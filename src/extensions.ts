export type FutureExtension =
  | "ai-article-generation"
  | "social-scraping"
  | "email-newsletter"
  | "human-approval-workflow";

export interface ExtensionModuleContract {
  name: FutureExtension;
  enabled: boolean;
}

export const extensionRegistry: ExtensionModuleContract[] = [
  { name: "ai-article-generation", enabled: false },
  { name: "social-scraping", enabled: false },
  { name: "email-newsletter", enabled: false },
  { name: "human-approval-workflow", enabled: false }
];
