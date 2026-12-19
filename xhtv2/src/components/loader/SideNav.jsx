import { Search } from 'lucide-react';
import clsx from 'clsx';
import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { preload } from '/src/utils/preload';
import { pages } from './pages';

const SideNav = ({ onSearch, condensed = false }) => {
  const openPageTab = loaderStore((state) => state.openPageTab);

  const items = [
    { name: 'Search', icon: Search, action: onSearch },
    ...Object.values(pages).map((page) => ({ name: page.title, icon: page.icon, page })),
  ];

  return (
    <div
      className={clsx(
        'flex flex-col gap-1 pb-2.5 pt-2 border-t border-white/8',
        condensed ? 'items-center px-2' : 'px-2.5',
      )}
    >
      {items.map(({ name, icon: Icon, page, action }) => (
        <button
          key={name}
          type="button"
          title={condensed ? name : undefined}
          onClick={action ?? (() => openPageTab(page))}
          onMouseEnter={() => page && preload(page.route)}
          className={clsx(
            'group flex items-center rounded-lg text-[0.8rem] hover:bg-white/5 active:scale-[0.98] duration-150',
            condensed ? 'justify-center w-8 h-8' : 'gap-2.5 px-2.5 h-9 text-left',
          )}
        >
          <Icon size={14} className="shrink-0 opacity-70 group-hover:opacity-100 duration-150" />
          {!condensed && <span className="truncate">{name}</span>}
        </button>
      ))}
    </div>
  );
};

export default SideNav;
