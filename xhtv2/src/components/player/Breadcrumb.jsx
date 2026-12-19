import { Gamepad2 } from 'lucide-react';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { pages } from '/src/components/loader/pages';
import theming from '/src/styles/theming.module.css';
import clsx from 'clsx';

const Breadcrumb = ({ theme, name }) => {
  // assuming you're coming from the gms page
  return (
    <div
      className={clsx(
        'flex h-2 w-fit max-w-72 px-3 p-4 items-center rounded-xl',
        theming.appItemColor,
        theming[`theme-${theme || 'hxt'}`],
      )}
    >
      <Gamepad2 size="16" /> &nbsp;
      <span className="hover:underline cursor-pointer" onClick={() => loaderStore.getState().openPageTab(pages.games)}>
        Games
      </span>
      <span className="mx-1">&gt;</span>
      <span className="truncate">{name}</span>
    </div>
  );
};

export default Breadcrumb;
