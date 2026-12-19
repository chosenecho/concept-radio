import { useLibrary } from '../library';
import { ExploreLoader } from '../components/navigation/ScreenLoader';
import '../styles/listen-art.css';

const empty = new Set<string>();
const unavailable = () => {};

export default function Reader() {
  const library = useLibrary();
  return (
    <div className="mobile-frame app-shell">
      <main className="app-main" id="main-content">
        <ExploreLoader label="概念目录">
          {({ ExploreScreen }) => <ExploreScreen activeSourceId="preset:random" currentTermId=""
          starredSet={new Set(library.starredIds)} masteredSet={new Set(library.masteredIds)}
          upNextSet={empty} recordedTermIds={empty}
          onToggleStar={library.toggleStar} onToggleMastered={library.toggleMastered}
          onPlaySingle={unavailable} onEnqueueNext={unavailable} onSwitchSource={unavailable} />}
        </ExploreLoader>
      </main>
    </div>
  );
}
