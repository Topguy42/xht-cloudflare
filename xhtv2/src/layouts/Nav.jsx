import loaderStore from '/src/utils/hooks/loader/useLoaderStore';
import { pages } from '../components/loader/pages';
import NavItem from '../components/NavItem';
import { LayoutGrid, Gamepad2, Cog } from 'lucide-react';
import { useOptions } from '/src/utils/optionsContext';
import nav from '../styles/nav.module.css';
import theme from '../styles/theming.module.css';
import clsx from 'clsx';
import Logo from '../components/Logo';
import { memo, useMemo } from 'react';

const itemSize = 16;

const navItems = [
  { name: 'Apps', id: 'btn-a', type: LayoutGrid, page: pages.apps },
  { name: 'Games', id: 'btn-g', type: Gamepad2, page: pages.games },
  { name: 'Settings', id: 'btn-s', type: Cog, page: pages.settings },
];

const Nav = memo(({ showLinks = true }) => {
  const openPageTab = loaderStore((state) => state.openPageTab);
  const goHome = loaderStore((state) => state.goHome);
  const { options } = useOptions();

  const scale = Number(options.navScale || 1);
  const dimensions = useMemo(
    () => ({
      navHeight: Math.round(60 * scale),
    }),
    [scale],
  );

  const items = useMemo(
    () =>
      navItems.map(({ page, ...item }) => ({
        ...item,
        route: page.route,
        size: itemSize,
        onClick: () => openPageTab(page),
      })),
    [openPageTab],
  );

  return (
    <div
      className={clsx(
        nav.nav,
        theme['nav-backgroundColor'],
        theme[`theme-${options.theme || 'hxt'}`],
        'w-full flex items-center px-6 gap-5 z-50 backdrop-blur-md',
      )}
      style={{ height: `${dimensions.navHeight}px` }}
    >
      <Logo size={Math.round(30 * scale)} action={goHome} />
      {showLinks && (
        <div className="flex items-center gap-1 ml-auto">
          <NavItem items={items} />
        </div>
      )}
    </div>
  );
});

Nav.displayName = 'Nav';
export default Nav;
