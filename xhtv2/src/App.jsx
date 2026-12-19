import Routing from './Routing';
import ReactGA from 'react-ga4';
import lazyLoad from './lazyWrapper';
import NotFound from './pages/NotFound';
import { useEffect, useMemo, memo, useState } from 'react';
import loaderStore from './utils/hooks/loader/useLoaderStore';
import { OptionsProvider, useOptions } from './utils/optionsContext';
import { initPreload } from './utils/preload';
import { designConfig as bgDesign } from './utils/config';
import useReg from './utils/hooks/loader/useReg';
import WorkerLogPanel from './components/WorkerLogPanel';
import './index.css';
import 'nprogress/nprogress.css';

const importApps = () => import('./pages/Apps');
const importGms = () => import('./pages/Apps2');
const importSettings = () => import('./pages/Settings');

const Apps = lazyLoad(importApps);
const Apps2 = lazyLoad(importGms);
const Settings = lazyLoad(importSettings);
const Player = lazyLoad(() => import('./pages/Player'));

const views = { apps: Apps, games: Apps2, settings: Settings, player: Player };

initPreload('apps', importApps);
initPreload('games', importGms);
initPreload('settings', importSettings);

function useTracking() {
  const page = loaderStore((state) => state.tabs.find((tab) => tab.active)?.route ?? 'web');

  useEffect(() => {
    ReactGA.send({ hitType: 'pageview', page: `/${page}` });
  }, [page]);
}

const ThemedApp = memo(() => {
  const { options } = useOptions();
  useReg();
  useTracking();

  const pages = useMemo(
    () => [
      { path: '/', element: null },
      { path: '/portal/k12/*', element: <NotFound /> },
      { path: '/ham/*', element: <NotFound /> },
      { path: '*', element: <NotFound /> },
    ],
    [],
  );

  const backgroundStyle = useMemo(() => {
    const bgDesignConfig =
      options.bgDesign === 'None'
        ? 'none'
        : (
            bgDesign.find((d) => d.value.bgDesign === options.bgDesign) || bgDesign[0]
          ).value.getCSS?.(options.bgDesignColor || '102, 105, 109') || 'none';

    return `
      body {
        color: ${options.siteTextColor || '#e5e5e5'};
        background-image: ${bgDesignConfig};
        background-color: ${options.bgColor || '#000000'};
      }
    `;
  }, [options.siteTextColor, options.bgDesign, options.bgDesignColor, options.bgColor]);

  return (
    <>
      <Routing pages={pages} views={views} />
      <WorkerLogPanel />
      <style>{backgroundStyle}</style>
    </>
  );
});

ThemedApp.displayName = 'ThemedApp';

const App = () => (
  <OptionsProvider>
    <ThemedApp />
  </OptionsProvider>
);

export default App;
