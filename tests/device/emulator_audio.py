"""Read the disposable emulator's digital mix from its authenticated loopback gRPC service.

The SDK defines streamAudio, the output-only RPC. Does not use a microphone,
change the host volume, or change any Android playback or hardening settings.
"""
import hashlib
import os
from pathlib import Path
import struct
import subprocess
import threading
import time

from run import AVD, require


class OutputStream:
    def __init__(self, serial, pid, directory):
        from grpc import channel_ready_future, insecure_channel
        import emulator_controller_pb2 as messages
        import emulator_controller_pb2_grpc as services
        from run import check_host
        check_host(serial)
        require(os.name == "nt" and pid > 0, "Windows AVD process required")
        running = Path(os.environ["LOCALAPPDATA"]) / "Temp/avd/running"
        info = (running / f"pid_{pid}.ini").read_text(encoding="utf-8")
        fields = dict(line.split("=", 1) for line in info.splitlines() if "=" in line)
        require(fields["avd.id"] == AVD and serial == "emulator-" + fields["port.serial"] and
                all(f'"-{flag}"' in fields["cmdline"] for flag in
                    ("read-only", "no-window", "no-snapshot", "no-audio", "grpc-use-token")),
                "Expected an isolated headless, read-only emulator")
        port = int(fields["grpc.port"])
        require(1024 < port <= 65535 and fields.get("grpc.token"), "Authenticated gRPC only")
        # Check ownership before passing the ephemeral emulator credential to a local socket.
        addresses = subprocess.check_output(["netstat.exe", "-ano", "-p", "tcp"], encoding="ascii",
                                            errors="ignore", timeout=12)
        listeners = [p for line in addresses.splitlines() if len(p := line.split()) == 5 and
                     p[0] == "TCP" and p[1].endswith(f":{port}") and p[2] == "0.0.0.0:0"]
        require(len(listeners) == 1 and listeners[0][1] == f"127.0.0.1:{port}" and listeners[0][4] == str(pid),
                "Controller is not the expected loopback process")
        self.root = directory
        self.channel = insecure_channel(f"127.0.0.1:{port}", options=[("grpc.enable_http_proxy", 0)])
        channel_ready_future(self.channel).result(timeout=5)
        self.rate = 24000
        self.call = services.EmulatorControllerStub(self.channel).streamAudio(
            messages.AudioFormat(samplingRate=self.rate, channels=0, format=1),
            metadata=(("authorization", "Bearer " + fields["grpc.token"]),), timeout=2100)
        self.stopping = False
        self.failure = None
        self.started = time.time()
        self.thread = threading.Thread(target=self.collect, daemon=True)
        self.thread.start()

    def collect(self):
        try:
            with (self.root / "emulator.pcm").open("xb") as pcm, (self.root / "packets.bin").open("xb") as idx:
                for packet in self.call:
                    require(packet.format.samplingRate == self.rate and packet.format.channels == 0 and
                            packet.format.format == 1 and len(packet.audio) % 2 == 0, "Wrong emulator audio format")
                    if not packet.audio:
                        continue
                    pcm.write(packet.audio)
                    idx.write(struct.pack("<qI", packet.timestamp, len(packet.audio) // 2))
            if not self.stopping:
                self.failure = "unexpected end of output"
        except Exception as exc:
            if not self.stopping:
                self.failure = type(exc).__name__

    def finish(self):
        self.stopping = True
        self.call.cancel()
        self.thread.join(timeout=8)
        self.channel.close()
        require(not self.failure and not self.thread.is_alive(), "Output stream failed: " + str(self.failure))
        def sha(file):
            with file.open("rb") as handle:
                return hashlib.file_digest(handle, "sha256").hexdigest()
        audio, packets = self.root / "emulator.pcm", self.root / "packets.bin"
        return dict(start=self.started, end=time.time(), rate=self.rate, format="mono-s16le",
                    samples=audio.stat().st_size // 2, packets=packets.stat().st_size // 12,
                    pcmSha256=sha(audio), indexSha256=sha(packets))
