import { create } from 'zustand';

const MAX_TABS = 20;

const createTab = ({ title, url, route, label, payload, isLoading = false }) => ({
  id: crypto.randomUUID(),
  title,
  url,
  route,
  label,
  payload,
  active: true,
  history: [url],
  historyIndex: 0,
  isLoading,
});

const store = create((set) => ({
  tabs: [
    {
      title: 'New Tab',
      id: crypto.randomUUID(),
      url: 'tabs://new',
      active: true,
      history: ['tabs://new'],
      historyIndex: 0,
      isLoading: false,
    },
  ],
  frameRefs: null,
  covered: false,
  showTabs: true,
  showMenu: false,
  iframeUrls: {},
  activeFrameRef: null,
  showUI: true,
  zoomLevels: {},
  webRequest: null,

  toggleUI: () => set((state) => ({ showUI: !state.showUI })),
  setZoom: (tabId, zoom, frameRef) => {
    const ifr = frameRef?.current;
    if (ifr) {
      ifr.style.transform = `scale(${zoom / 100})`;
      ifr.style.transformOrigin = 'top left';
      ifr.style.width = `${100 / (zoom / 100)}%`;
      ifr.style.height = `${100 / (zoom / 100)}%`;
    }
    set((state) => ({
      zoomLevels: { ...state.zoomLevels, [tabId]: zoom },
    }));
  },
  resetZoom: (tabId, frameRef) => {
    const ifr = frameRef?.current;
    if (ifr) {
      ifr.style.transform = '';
      ifr.style.width = '';
      ifr.style.height = '';
    }
    set((state) => ({
      zoomLevels: { ...state.zoomLevels, [tabId]: 100 },
    }));
  },
  setShowTabs: (value) => set({ showTabs: value }),
  setCovered: (covered) => set({ covered }),
  toggleTabs: () => set((state) => ({ showTabs: !state.showTabs })),
  toggleMenu: () => set((state) => ({ showMenu: !state.showMenu })),
  setFrameRefs: (refs) => set({ frameRefs: refs }),
  addTab: (tab) =>
    set((state) => ({
      tabs: [
        ...state.tabs,
        {
          ...tab,
          history: [tab.url || 'tabs://new'],
          historyIndex: 0,
          isLoading: false,
        },
      ],
    })),
  openPageTab: ({ title, url, route, payload }) =>
    set((state) => {
      const existing = payload ? undefined : state.tabs.find((tab) => tab.route === route);
      if (existing) {
        return { tabs: state.tabs.map((tab) => ({ ...tab, active: tab.id === existing.id })) };
      }
      if (state.tabs.length >= MAX_TABS) return state;
      return {
        tabs: [
          ...state.tabs.map((tab) => ({ ...tab, active: false })),
          createTab({ title, url, route, payload }),
        ],
      };
    }),
  goHome: () =>
    set((state) => {
      const homeTab = state.tabs.find((tab) => tab.url === 'tabs://new');
      if (homeTab) {
        return { tabs: state.tabs.map((tab) => ({ ...tab, active: tab.id === homeTab.id })) };
      }
      if (state.tabs.length >= MAX_TABS) return state;
      return {
        tabs: [
          ...state.tabs.map((tab) => ({ ...tab, active: false })),
          createTab({ title: 'New Tab', url: 'tabs://new' }),
        ],
      };
    }),
  requestWeb: (request) => set({ webRequest: request }),
  openWebTab: ({ title = 'New Tab', url, label }) =>
    set((state) => {
      if (state.tabs.length >= MAX_TABS) return state;
      return {
        tabs: [
          ...state.tabs.map((tab) => ({ ...tab, active: false })),
          createTab({ title, url, label, isLoading: true }),
        ],
      };
    }),
  removeTab: (tabId) => set((state) => ({ tabs: state.tabs.filter(({ id }) => id != tabId) })),
  setActive: (tabId) =>
    set((state) => ({
      tabs: state.tabs.map((tab) => ({ ...tab, active: tab.id === tabId })),
    })),
  //this makes the tab BEFORE The matching tab active (all others false)
  setLastActive: (tabId) =>
    set((state) => {
      const index = state.tabs.findIndex((tab) => tab.id === tabId);
      const prevIndex = index > 0 ? index - 1 : index + 1;

      return {
        tabs: state.tabs.map((tab, i) => ({ ...tab, active: i === prevIndex })),
      };
    }),
  //this updates url property of matching tab and merges
  updateUrl: (tabId, url, addToHistory = true) =>
    set((state) => ({
      tabs: state.tabs.map((tab) => {
        if (tab.id !== tabId) return tab;
        
        if (!url || (typeof url === 'string' && url.trim() === '')) {
          return tab;
        }

        if (addToHistory) {
          //FORWARD history gets removed -- & add new url
          //a page tab has no history to keep, so it starts fresh as a web tab
          const newHistory = [
            ...(tab.route ? [] : tab.history.slice(0, tab.historyIndex + 1)),
            url,
          ];
          return {
            ...tab,
            url,
            route: undefined,
            label: undefined,
            history: newHistory,
            historyIndex: newHistory.length - 1,
            isLoading: url !== 'tabs://new',
          };
        }
        return { ...tab, url, route: undefined, isLoading: url !== 'tabs://new' };
      }),
    })),
  updateTitle: (tabId, title) =>
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, title } : tab)),
    })),
  setTabLabel: (tabId, label) =>
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, label } : tab)),
    })),
  setLoading: (tabId, isLoading) =>
    set((state) => ({
      tabs: state.tabs.map((tab) => (tab.id === tabId ? { ...tab, isLoading } : tab)),
    })),
  refreshTab: (tabId) => {
    const state = store.getState();
    const iframe = state.frameRefs?.current?.[tabId];
    if (iframe?.contentWindow) {
      iframe.contentWindow.location.reload();
    }
  },
  goBack: (tabId, onNewTab) => {
    set((state) => {
      const updatedTbs = state.tabs.map((tab) => {
        if (tab.id !== tabId || tab.historyIndex <= 0) return tab;

        const newIndex = tab.historyIndex - 1;
        const newUrl = tab.history[newIndex];

        if (newUrl === 'tabs://new' && onNewTab) {
          onNewTab();
        }

        return {
          ...tab,
          url: newUrl,
          label: undefined,
          historyIndex: newIndex,
          isLoading: true,
        };
      });

      const tab = updatedTbs.find((t) => t.id === tabId);
      const newIframeUrls = tab ? { ...state.iframeUrls, [tabId]: tab.url } : state.iframeUrls;

      return { tabs: updatedTbs, iframeUrls: newIframeUrls };
    });
  },
  goForward: (tabId) => {
    set((state) => {
      const updatedTbs = state.tabs.map((tab) => {
        if (tab.id !== tabId || tab.historyIndex >= tab.history.length - 1) return tab;

        const newIndex = tab.historyIndex + 1;
        return {
          ...tab,
          url: tab.history[newIndex],
          label: undefined,
          historyIndex: newIndex,
          isLoading: true,
        };
      });

      const tab = updatedTbs.find((t) => t.id === tabId);
      const newIframeUrls = tab ? { ...state.iframeUrls, [tabId]: tab.url } : state.iframeUrls;

      return { tabs: updatedTbs, iframeUrls: newIframeUrls };
    });
  },
  setIframeUrl: (tabId, url) =>
    set((state) => ({
      iframeUrls: {
        ...state.iframeUrls,
        [tabId]: url,
      },
    })),
  updateActiveFrameRef: (ref) => set({ activeFrameRef: ref }),
}));

export default store;
