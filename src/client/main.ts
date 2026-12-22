import { restoreCollectionLink, setupCollection } from "./collection.ts";
import { setupActiveSection, setupMenu } from "./navigation.ts";
import { setupLanguageLinks, setupTheme } from "./preferences.ts";

setupTheme();
setupLanguageLinks();
setupMenu();
setupActiveSection();
setupCollection();
restoreCollectionLink();
