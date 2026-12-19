import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { useOptions } from '/src/utils/optionsContext';
import clsx from 'clsx';
import { preload } from '/src/utils/preload';
import { memo } from 'react';

const NavItem = ({ items }) => {
  const activeRoute = loaderStore((state) => state.tabs.find((tab) => tab.active)?.route);
  const { options } = useOptions();
  const active = options.navItemActive || '#ffffff';
  const scale = Number(options.navScale || 1);

  return (
    <>
      {items.map((item) => {
        const Icon = item.type;
        const isActive = activeRoute === item.route;

        return (
          <span
            key={item.id}
            className={clsx(
              'flex gap-2 items-center h-9 px-3.5 rounded-full cursor-pointer duration-150',
              isActive ? 'bg-white/10' : 'opacity-60 hover:opacity-100 hover:bg-white/5',
            )}
            style={{
              ...(isActive ? { color: active } : null),
              fontSize: `${14 * scale}px`,
            }}
            onClick={item.onClick}
            onMouseEnter={() => preload(item.route)}
            onFocus={() => preload(item.route)}
          >
            {Icon && <Icon size={Math.round(item.size * scale)} />}
            <span>{item.name}</span>
          </span>
        );
      })}
    </>
  );
};

export default memo(NavItem);
