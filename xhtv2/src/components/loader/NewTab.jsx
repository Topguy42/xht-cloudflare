import Search from '../SearchContainer';
import QuickLinks from '../QuickLinks';
import Logo from '../Logo';
import NewTabBackground from './NewTabBackground';

import { process } from '/src/utils/hooks/loader/utils';

const NewTab = ({ id, updateFn, options = {} }) => {
  const navigating = {
    id: id,
    go: updateFn,
    process: (input) => process(input, false, options.prType || 'auto', options.engine || undefined),
  };
  return (
    <div className="relative h-full overflow-hidden">
      <NewTabBackground isLight={options.type === 'light'} />
      <div className="relative h-full overflow-auto flex flex-col items-center justify-center p-6 gap-6">
        <div className="drop-shadow-[0_0_28px_rgba(255,255,255,0.28)]">
          <Logo size={80} options="mb-2" />
        </div>
        <div className="h-px w-56 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
        <Search nav={false} navigating={navigating} />
        <QuickLinks nav={false} navigating={navigating} />
      </div>
    </div>
  );
};

export default NewTab;
