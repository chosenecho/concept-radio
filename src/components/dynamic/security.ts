import type { DisciplineDynamicMap } from './canvasUtils';

export const securityDynamic: DisciplineDynamicMap = {
  'sec-crypto-keys': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    // Left: Alice, Right: Bob
    drawBox(22, 46, 74, 78, rgba(0.85), 'rgba(15, 23, 42, 0.9)', 8);
    drawText('发送方', 59, 64, '#f1f5f9', 10, 700);
    drawText('Alice', 59, 80, muted(0.85), 9, 600);

    drawBox(264, 46, 74, 78, rgba(0.85), 'rgba(15, 23, 42, 0.9)', 8);
    drawText('接收方', 301, 64, '#f1f5f9', 10, 700);
    drawText('Bob', 301, 80, muted(0.85), 9, 600);

    // Channel
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(96, 85);
    ctx.lineTo(264, 85);
    ctx.strokeStyle = muted(0.45);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
    drawText('公开网络信道', 180, 136, muted(0.8), 9, 600);

    const prog = (t * 0.55) % 1;

    if (phase === 0) {
      // Symmetric: same gold key both sides, risk when sending key
      drawText('对称加密：同一把密钥', 180, 24, gold(0.98), 10, 700);
      drawBox(32, 94, 54, 20, gold(0.9), 'rgba(251, 191, 36, 0.16)', 4);
      drawText('🔑 金钥', 59, 104, gold(0.98), 8.5, 700);
      drawBox(274, 94, 54, 20, gold(0.9), 'rgba(251, 191, 36, 0.16)', 4);
      drawText('🔑 金钥', 301, 104, gold(0.98), 8.5, 700);

      // Key traveling in open channel -> intercepted warning
      const kx = 104 + prog * 152;
      drawArrow(102, 85, 258, 85, gold(0.85), 1.6);
      drawGlowDot(kx, 85, 5, gold(1), 10);
      drawBox(132, 46, 96, 24, rose(0.85), 'rgba(244, 63, 94, 0.14)', 12);
      drawText('⚠ 传钥易被窃听', 180, 58, rose(0.98), 8.5, 700);
    } else if (phase === 1) {
      // Asymmetric Step 1: Bob shares public lock, Alice encrypts with public key
      drawText('非对称加密：公钥上锁', 180, 24, emerald(0.98), 10, 700);
      drawBox(32, 94, 54, 20, emerald(0.9), 'rgba(52, 211, 153, 0.16)', 4);
      drawText('🔒 公钥', 59, 104, emerald(0.98), 8.5, 700);
      drawBox(274, 94, 54, 20, rose(0.9), 'rgba(244, 63, 94, 0.16)', 4);
      drawText('🗝 私钥', 301, 104, rose(0.98), 8.5, 700);

      // Public key broadcast Bob -> Alice (top arc)
      drawArrow(260, 56, 100, 56, emerald(0.75), 1.4);
      drawText('公开广播“公钥锁”', 180, 44, emerald(0.92), 8.5, 600);

      // Locked packet Alice -> Bob
      const px = 104 + prog * 152;
      drawArrow(100, 85, 260, 85, rgba(0.9), 1.8);
      drawBox(px - 22, 74, 44, 22, emerald(0.95), 'rgba(7, 11, 20, 0.95)', 5);
      drawText('🔒密文', px, 85, emerald(0.98), 8.5, 700);
    } else {
      // Asymmetric Step 2: Only Bob's private key unlocks
      drawText('非对称加密：私钥独解', 180, 24, rose(0.98), 10, 700);
      drawBox(32, 94, 54, 20, emerald(0.6), 'rgba(52, 211, 153, 0.08)', 4);
      drawText('🔒 公钥', 59, 104, emerald(0.8), 8.5, 600);
      drawBox(274, 94, 54, 20, rose(0.95), 'rgba(244, 63, 94, 0.22)', 4);
      drawText('🗝 私钥', 301, 104, rose(0.98), 8.5, 700);

      drawBox(128, 70, 104, 30, muted(0.7), 'rgba(15, 23, 42, 0.9)', 6);
      drawText('旁人有公钥也解不开', 180, 85, muted(0.9), 8.5, 600);
      drawGlowDot(301, 104, 4 + 1.5 * Math.sin(t * 5), rose(1), 12);
      drawBox(254, 130, 92, 22, emerald(0.9), 'rgba(52, 211, 153, 0.16)', 11);
      drawText('✓ 解开明文', 300, 141, emerald(0.98), 9, 700);
    }

    const captions = [
      '对称加密：收发共用一把钥匙，安全传递钥匙是难题',
      '非对称加密：用对方公开的“公钥锁”锁上密文发送',
      '只有对方独有的“私钥”能开锁，彻底解决传钥难题',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'sec-hash-avalanche': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const bitsA = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0];
    const bitsB = [0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1];
    const showDiff = phase === 2;
    const activeB = showDiff ? bitsB : bitsA;

    const drawRow = (y: number, text: string, changedLast: boolean, bits: number[], compareWith?: number[]) => {
      // Input box
      drawBox(24, y, 76, 36, changedLast ? rose(0.9) : rgba(0.8), 'rgba(15, 23, 42, 0.9)', 6);
      if (changedLast) {
        drawText('hell', 54, y + 18, '#f1f5f9', 11, 700);
        drawText('p', 75, y + 18, rose(1), 12, 800);
      } else {
        drawText(text, 62, y + 18, '#f1f5f9', 11, 700);
      }

      // Hash box
      drawArrow(102, y + 18, 122, y + 18, muted(0.8), 1.4);
      drawBox(124, y + 3, 52, 30, gold(0.85), 'rgba(251, 191, 36, 0.12)', 6);
      drawText('Hash', 150, y + 18, gold(0.98), 9.5, 700);
      drawArrow(178, y + 18, 198, y + 18, muted(0.8), 1.4);

      // 16-bar fingerprint barcode
      drawBox(200, y, 136, 36, showDiff && compareWith ? rose(0.85) : emerald(0.75), 'rgba(7, 11, 20, 0.92)', 6);
      for (let i = 0; i < 16; i++) {
        const bx = 207 + i * 7.8;
        const flipped = compareWith ? bits[i] !== compareWith[i] : false;
        const h = bits[i] === 1 ? 22 : 10;
        const by = y + 29 - h;
        ctx.fillStyle = flipped ? rose(0.95) : emerald(0.88);
        ctx.fillRect(bx, by, 5, h);
      }
    };

    drawText('输入原文', 62, 24, muted(0.9), 9, 600);
    drawText('哈希算法', 150, 24, gold(0.9), 9, 600);
    drawText('数字指纹（二进制条码）', 268, 24, muted(0.9), 9, 600);

    drawRow(38, 'hello', false, bitsA);
    drawRow(98, 'hello', phase >= 1, activeB, showDiff ? bitsA : undefined);

    if (phase === 0) {
      drawBox(118, 140, 124, 20, emerald(0.85), 'rgba(52, 211, 153, 0.14)', 10);
      drawText('指纹 100% 完全一致', 180, 150, emerald(0.98), 9, 700);
    } else if (phase === 1) {
      const waveX = 82 + ((t * 110) % 120);
      drawGlowDot(waveX, 116, 4.5, rose(1), 12);
      drawText('仅改动 1 个字符：o → p', 180, 150, rose(0.98), 9.5, 700);
    } else {
      drawBox(98, 140, 164, 20, rose(0.92), 'rgba(244, 63, 94, 0.16)', 10);
      drawText('⚡ 雪崩效应：12/16 位剧烈翻转', 180, 150, rose(0.98), 9, 700);
    }

    const captions = [
      '相同输入经哈希计算，必然得到完全一致的数字指纹',
      '仅改动原文中的 1 个字符（o → p），重新计算哈希',
      '雪崩效应：输出指纹剧烈翻转，无法从结果反推原文',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'sec-mitm': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const prog = (t * 0.65) % 1;

    // Alice (left) and Bob (right)
    drawBox(22, 74, 72, 54, rgba(0.85), 'rgba(15, 23, 42, 0.9)', 7);
    drawText('用户 A', 58, 94, '#f1f5f9', 10, 700);
    drawText(phase === 2 ? '发:转100元' : '发送端', 58, 112, phase === 2 ? emerald(0.95) : muted(0.8), 8.5, 600);

    drawBox(266, 74, 72, 54, rgba(0.85), 'rgba(15, 23, 42, 0.9)', 7);
    drawText('银行 B', 302, 94, '#f1f5f9', 10, 700);
    drawText(phase === 2 ? '收:转9999!' : '接收端', 302, 112, phase === 2 ? rose(0.98) : muted(0.8), 8.5, 600);

    // Attacker M position: lurking above in phase 0, drops into middle in phase 1 & 2
    const my = phase === 0 ? 22 : 74;
    drawBox(
      142,
      my,
      76,
      phase === 0 ? 32 : 54,
      phase === 0 ? muted(0.55) : rose(0.95),
      phase === 0 ? 'rgba(15, 23, 42, 0.7)' : 'rgba(244, 63, 94, 0.16)',
      7
    );
    drawText('中间人 M', 180, my + (phase === 0 ? 16 : 18), phase === 0 ? muted(0.75) : rose(0.98), 9.5, 700);
    if (phase >= 1) {
      drawText(phase === 1 ? '冒充双方' : '窃听并篡改', 180, my + 38, gold(0.98), 8.5, 700);
    }

    if (phase === 0) {
      // Direct secure line
      drawArrow(96, 101, 264, 101, emerald(0.9), 2);
      const px = 100 + prog * 158;
      drawGlowDot(px, 101, 4.5, emerald(1), 10);
      drawText('正常直连通信', 180, 144, emerald(0.95), 9.5, 600);
    } else if (phase === 1) {
      // Hijacked into two segments
      drawArrow(96, 101, 140, 101, gold(0.9), 1.8);
      drawArrow(220, 101, 264, 101, gold(0.9), 1.8);
      drawText('以为连着B', 118, 62, muted(0.85), 8.5, 600);
      drawText('以为连着A', 242, 62, muted(0.85), 8.5, 600);
      drawArrow(180, 44, 180, 70, rose(0.9), 1.6);
      drawText('悄然插入链路中央', 180, 32, rose(0.95), 9.5, 700);
    } else {
      // Tampering in transit
      drawArrow(96, 101, 140, 101, emerald(0.85), 1.8);
      drawArrow(220, 101, 264, 101, rose(0.95), 2);

      // Left green packet, right red tampered packet
      const lx = 98 + prog * 38;
      const rx = 222 + prog * 38;
      drawGlowDot(lx, 101, 4, emerald(1), 8);
      drawGlowDot(rx, 101, 4.5, rose(1), 12);

      // Dashed illusion line below
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(58, 130);
      ctx.quadraticCurveTo(180, 152, 302, 130);
      ctx.strokeStyle = muted(0.5);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
      drawText('双方以为安全直连，实则已被改包', 180, 146, rose(0.95), 9, 700);
    }

    const captions = [
      '正常通信：消息在收发双方之间直接传输',
      '中间人悄悄插入信道中央，分别冒充双方建立连接',
      '窃听与篡改：数据经黑客中转被改写，双方却毫无察觉',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'sec-ddos-flood': ({ ctx, t, phase, gold, rose, emerald, muted, drawText, drawBox, drawGlowDot }) => {
    // Narrow doorway funnel at x = 208..230
    ctx.fillStyle = muted(0.35);
    ctx.fillRect(204, 24, 18, 42);
    ctx.fillRect(204, 108, 18, 44);
    ctx.strokeStyle = muted(0.8);
    ctx.lineWidth = 1.4;
    ctx.strokeRect(204, 24, 18, 42);
    ctx.strokeRect(204, 108, 18, 44);
    drawText('窄入口', 213, 16, muted(0.85), 8.5, 600);

    // Target Server (right)
    const overloaded = phase === 2;
    drawBox(
      250,
      46,
      86,
      84,
      overloaded ? rose(0.95) : emerald(0.85),
      overloaded ? 'rgba(244, 63, 94, 0.16)' : 'rgba(15, 23, 42, 0.9)',
      8
    );
    drawText('目标服务器', 293, 64, '#f1f5f9', 9.5, 700);
    drawText(overloaded ? '503 瘫痪!' : phase === 1 ? '高负载警告' : '响应正常', 293, 82, overloaded ? rose(0.98) : phase === 1 ? gold(0.98) : emerald(0.95), 9, 700);

    // Load bar inside server
    const load = phase === 0 ? 0.22 : phase === 1 ? 0.72 + Math.sin(t * 6) * 0.08 : 1;
    drawBox(262, 100, 62, 14, muted(0.6), 'rgba(7, 11, 20, 0.9)', 3);
    ctx.fillStyle = overloaded ? rose(0.95) : phase === 1 ? gold(0.9) : emerald(0.9);
    ctx.fillRect(264, 102, 58 * load, 10);

    // Legitimate User (bottom-left)
    drawBox(22, 114, 64, 34, emerald(0.85), 'rgba(52, 211, 153, 0.12)', 6);
    drawText('正常用户', 54, 131, emerald(0.98), 9, 700);

    // Botnet zombies (top-left cluster)
    const zombies = [
      { x: 38, y: 38 },
      { x: 74, y: 32 },
      { x: 46, y: 64 },
      { x: 84, y: 58 },
      { x: 42, y: 90 },
      { x: 80, y: 84 },
    ];
    zombies.forEach((z) => {
      drawBox(z.x - 10, z.y - 8, 20, 16, phase === 0 ? muted(0.45) : rose(0.9), 'rgba(15, 23, 42, 0.9)', 4);
      drawText('肉', z.x, z.y, phase === 0 ? muted(0.55) : rose(0.95), 8, 700);
    });
    if (phase >= 1) {
      drawText('僵尸肉鸡群', 60, 18, rose(0.95), 8.5, 700);
    }

    // Packets animation
    if (phase === 0) {
      // Smooth green packets from user to server
      for (let i = 0; i < 3; i++) {
        const p = (t * 0.55 + i / 3) % 1;
        const px = 88 + p * 160;
        const py = 131 + (87 - 131) * Math.min(1, p * 1.4);
        drawGlowDot(px, py, 3.8, emerald(1), 8);
      }
    } else {
      // Flood of red packets from zombies into narrow doorway
      for (let i = 0; i < 18; i++) {
        const z = zombies[i % zombies.length];
        const p = (t * (phase === 2 ? 1.15 : 0.85) + i / 18) % 1;
        const targetX = phase === 2 ? 196 : 246;
        const px = z.x + 12 + p * (targetX - z.x - 12);
        const py = z.y + p * (87 - z.y) + Math.sin(i * 2.3) * (1 - p) * 6;
        drawGlowDot(px, py, 3, rose(0.95), 6);
      }

      if (phase === 2) {
        // Jammed red pile at doorway
        drawBox(186, 68, 36, 38, rose(1), 'rgba(244, 63, 94, 0.45)', 6);
        drawText('塞满', 204, 87, '#ffffff', 9, 700);

        // Legitimate user's green packet bouncing back
        const b = (t * 0.9) % 1;
        const gx = b < 0.5 ? 90 + (b / 0.5) * 86 : 176 - ((b - 0.5) / 0.5) * 44;
        const gy = 131 - (gx - 90) * 0.3;
        drawGlowDot(gx, gy, 4, emerald(1), 8);
        drawText('被挤出!', 142, 140, rose(0.95), 8.5, 700);
      }
    }

    const captions = [
      '正常状态：服务器入口通畅，合法请求快速响应',
      '海量受控肉鸡同时发包，垃圾流量涌向狭窄入口',
      '带宽与连接池被彻底塞满，正常用户无法访问服务',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'sec-zero-trust': ({ ctx, t, phase, rgba, gold, rose, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const resources = [
      { x: 280, y: 46, label: '财务库' },
      { x: 280, y: 88, label: '代码库' },
      { x: 280, y: 130, label: '用户库' },
    ];

    if (phase === 0) {
      // Old Castle-and-Moat perimeter
      ctx.save();
      ctx.setLineDash([5, 4]);
      drawBox(112, 22, 226, 130, muted(0.65), 'rgba(15, 23, 42, 0.5)', 10);
      ctx.restore();
      drawText('传统内网（默认彼此信任）', 225, 34, muted(0.85), 9, 600);

      // Breached perimeter gate
      drawBox(22, 70, 64, 36, rose(0.9), 'rgba(244, 63, 94, 0.16)', 6);
      drawText('入侵者', 54, 88, rose(0.98), 9.5, 700);
      drawArrow(88, 88, 146, 88, rose(0.95), 2);
      drawText('突破外墙', 112, 72, rose(0.95), 8.5, 700);

      // Lateral movement across all 3 resources
      const prog = (t * 0.7) % 1;
      resources.forEach((r) => {
        drawBox(r.x - 36, r.y - 14, 72, 28, rose(0.85), 'rgba(244, 63, 94, 0.14)', 6);
        drawText(r.label, r.x, r.y, rose(0.98), 9.5, 700);
        drawArrow(150, 88, r.x - 38, r.y, rose(0.8), 1.5);
        const px = 150 + prog * (r.x - 188);
        const py = 88 + prog * (r.y - 88);
        drawGlowDot(px, py, 3.5, rose(1), 8);
      });
      drawText('横向漫游失守', 184, 142, rose(0.95), 9, 700);
    } else {
      // Zero Trust: Central Policy Verification Engine
      drawBox(22, 46, 66, 34, emerald(0.85), 'rgba(52, 211, 153, 0.12)', 6);
      drawText('合法员工', 55, 63, emerald(0.98), 9, 700);

      drawBox(22, 102, 66, 34, rose(0.85), 'rgba(244, 63, 94, 0.12)', 6);
      drawText('异常内网', 55, 119, rose(0.98), 9, 700);

      // Policy Engine
      drawBox(122, 42, 78, 96, gold(0.95), 'rgba(251, 191, 36, 0.12)', 8);
      drawText('零信任引擎', 161, 62, gold(0.98), 9.5, 700);
      drawText('查身份', 161, 82, '#f1f5f9', 8.5, 600);
      drawText('查设备', 161, 98, '#f1f5f9', 8.5, 600);
      drawText('最小权限', 161, 114, emerald(0.95), 8.5, 700);

      // Each resource individually locked
      resources.forEach((r, idx) => {
        const allowed = phase === 2 && idx === 1;
        drawBox(
          r.x - 42,
          r.y - 14,
          84,
          28,
          allowed ? emerald(0.95) : rgba(0.8),
          allowed ? 'rgba(52, 211, 153, 0.16)' : 'rgba(15, 23, 42, 0.92)',
          6
        );
        drawText(`🔒 ${r.label}`, r.x, r.y, allowed ? emerald(0.98) : '#f1f5f9', 9, 700);
      });

      drawArrow(90, 63, 120, 74, emerald(0.85), 1.5);
      drawArrow(90, 119, 120, 108, rose(0.85), 1.5);

      if (phase === 1) {
        drawText('取消默认可信 · 逐个资源独立设防', 180, 24, gold(0.95), 9.5, 700);
      } else {
        // Legitimate request granted ONLY to 代码库
        const p = (t * 0.75) % 1;
        drawArrow(202, 88, 236, 88, emerald(0.95), 2);
        drawGlowDot(204 + p * 30, 88, 3.8, emerald(1), 8);
        drawText('仅放行单项', 219, 75, emerald(0.95), 8, 700);

        // Anomalous request blocked
        drawText('✕ 越权拦截', 219, 124, rose(0.98), 8.5, 700);
        drawText('永不信任，始终验证', 180, 24, emerald(0.98), 9.5, 700);
      }
    }

    const captions = [
      '传统边界安全：一旦突破外墙，攻击者在内网畅通无阻',
      '零信任架构：取消“默认可信内网”，每个资源独立设防',
      '每次访问皆须校验身份与最小权限，彻底阻断横向渗透',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },

  'sec-zkp': ({ ctx, t, phase, rgba, gold, emerald, muted, drawText, drawBox, drawArrow, drawGlowDot }) => {
    const cx = 196;
    const cy = 84;
    const rx = 74;
    const ry = 46;

    // Cave ring (upper path A, lower path B)
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(0.55);
    ctx.lineWidth = 14;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(7, 11, 20, 0.92)';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Entrance corridor on left
    ctx.beginPath();
    ctx.moveTo(84, cy);
    ctx.lineTo(cx - rx + 4, cy);
    ctx.strokeStyle = rgba(0.65);
    ctx.lineWidth = 10;
    ctx.stroke();

    // Path labels
    drawText('上路 A', cx, cy - ry - 14, rgba(0.95), 9, 700);
    drawText('下路 B', cx, cy + ry + 14, rgba(0.95), 9, 700);

    // Magic password door on far right of ring
    const doorOpen = phase === 1;
    drawBox(
      cx + rx - 14,
      cy - 14,
      28,
      28,
      doorOpen ? emerald(0.98) : gold(0.9),
      doorOpen ? 'rgba(52, 211, 153, 0.25)' : 'rgba(251, 191, 36, 0.2)',
      6
    );
    drawText(doorOpen ? '开' : '密', cx + rx, cy, doorOpen ? emerald(1) : gold(1), 10, 700);
    drawText('密码门', cx + rx + 34, cy, gold(0.9), 8.5, 600);

    // Verifier at entrance
    drawBox(22, cy - 22, 60, 44, rgba(0.85), 'rgba(15, 23, 42, 0.92)', 7);
    drawText('验证者', 52, cy - 6, '#f1f5f9', 9.5, 700);
    drawText('洞口守候', 52, cy + 10, muted(0.85), 8, 600);

    // Prover animated dot
    const p = (t * 0.55) % 1;
    if (phase === 0) {
      // Prover sneaks into upper path A (angle PI -> 1.75*PI)
      const ang = Math.PI + p * Math.PI * 0.78;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      drawGlowDot(px, py, 5.5, gold(1), 12);
      drawText('秘密选路进入', cx, cy, muted(0.9), 9, 600);
    } else if (phase === 1) {
      // Verifier shouts challenge "从下路B出来!", Prover passes through magic door
      drawBox(24, 20, 114, 24, gold(0.9), 'rgba(251, 191, 36, 0.16)', 12);
      drawText('喊话：从下路 B 出来!', 81, 32, gold(0.98), 8.5, 700);

      // Prover crosses from top-right through magic door to bottom-right
      const ang = -0.35 + p * 0.95;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      drawGlowDot(px, py, 5.5, emerald(1), 14);
      drawText('用密码穿门 →', cx, cy, emerald(0.95), 9, 700);
    } else {
      // Prover exits from B back to entrance
      const ang = 0.25 * Math.PI + p * 0.72 * Math.PI;
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      drawGlowDot(px, py, 5.5, emerald(1), 12);

      drawBox(132, cy - 16, 128, 32, emerald(0.95), 'rgba(52, 211, 153, 0.16)', 8);
      drawText('连对20轮 ✓ 确信知密', 196, cy - 4, emerald(0.98), 9, 700);
      drawText('密码内容：零泄露', 196, cy + 9, gold(0.95), 8, 600);
      drawArrow(126, cy, 86, cy, emerald(0.85), 1.6);
    }

    const captions = [
      '证明者随机选路进入环形洞穴，验证者在洞口无法看见',
      '验证者随机指定出口，知密者用密码穿门从指定侧走出',
      '重复多轮全对：验证者确信你懂密码，却丝毫不知密码内容',
    ];
    drawText(captions[phase], 180, 172, '#e2e8f0', 10, 600);
  },
};
