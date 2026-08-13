import { HTTP_STATUS } from "../constants";
import { cmsRepository, CMS_SETTING_KEYS } from "../repositories/cms.repository";
import { AppError } from "../utils/AppError";

export const cmsService = {
  async listPages() {
    return cmsRepository.listPages();
  },

  async getPage(slug: string) {
    const page = await cmsRepository.findBySlug(slug);
    if (!page) {
      throw new AppError("Page not found", HTTP_STATUS.NOT_FOUND);
    }
    return page;
  },

  /** Public pages only (published). */
  async getPublishedPage(slug: string) {
    const page = await cmsRepository.findBySlug(slug, true);
    if (!page) {
      throw new AppError("Page not found", HTTP_STATUS.NOT_FOUND);
    }
    return page;
  },

  /** Published pages only (public listing). */
  async listPublishedPages() {
    return cmsRepository.listPages(true);
  },

  /** Navigation config (public). */
  async getNavigation() {
    return cmsRepository.getSetting(CMS_SETTING_KEYS.NAVIGATION);
  },

  /** Homepage layout config (public). */
  async getHomepage() {
    return cmsRepository.getSetting(CMS_SETTING_KEYS.HOMEPAGE);
  },

  async updatePage(
    slug: string,
    input: { title?: string; content?: string; published?: boolean },
    updatedBy: string
  ) {
    const existing = await cmsRepository.findBySlug(slug);
    if (!existing) {
      throw new AppError("Page not found", HTTP_STATUS.NOT_FOUND);
    }
    return cmsRepository.updatePage(slug, input, updatedBy);
  },

  /** Returns the navigation, site settings and homepage layout. */
  async getSettings() {
    const [navigation, settings, homepage] = await Promise.all([
      cmsRepository.getSetting(CMS_SETTING_KEYS.NAVIGATION),
      cmsRepository.getSetting(CMS_SETTING_KEYS.SETTINGS),
      cmsRepository.getSetting(CMS_SETTING_KEYS.HOMEPAGE),
    ]);
    return { navigation, settings, homepage };
  },

  async setSetting(key: string, value: unknown, updatedBy: string) {
    const allowed = Object.values(CMS_SETTING_KEYS);
    if (!allowed.includes(key as never)) {
      throw new AppError("Unknown CMS setting key", HTTP_STATUS.BAD_REQUEST);
    }
    await cmsRepository.setSetting(key, value, updatedBy);
    return { key, value };
  },
};
