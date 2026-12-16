/* pages/services/main.js — Shared entrypoint for /services/<track>/ subpages.
   Reads data-i18n-page from <html> so all three Services routes share one module and one CSP profile. */
import { init as initI18n, swapLang, setPage } from '../../core/i18n.js';
import { init as initTheme }                    from '../../core/theme.js';
import { init as initProgress }                 from '../../core/progress.js';
import { init as initNavChrome }                from '../../core/navchrome.js';
import { init as initLegal }                    from '../../core/legal.js';
import { init as initDecoration }               from '../../core/decoration.js';
import { init as initSlogan }                   from '../about/slogan.js';
import { init as initIndex }                    from '../../core/brief-index.js';
import { init as initFunnel }                   from './funnel.js';

const pageBase = document.documentElement.dataset.i18nPage;
if (pageBase) setPage(pageBase);

document.addEventListener('DOMContentLoaded', () => {
  initI18n();
  initTheme();
  initProgress();
  initNavChrome({ swapLang });
  initLegal({ swapLang });
  initSlogan();
  initDecoration();
  initIndex();
  initFunnel();
});
