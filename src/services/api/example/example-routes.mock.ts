import { accountRoutes } from "./example-account-routes.mock";
import { fileRoutes } from "./example-files.mock";
import { projectRoutes } from "./example-project-routes.mock";
import { reportRoutes } from "./example-report-routes.mock";
import type { ExampleRoute } from "./example-router.mock";
import { settingsRoutes } from "./example-settings-routes.mock";
import { taskRoutes } from "./example-task-routes.mock";
import { teamRoutes } from "./example-team-routes.mock";

export const EXAMPLE_ROUTES: readonly ExampleRoute[] = [
  ...accountRoutes,
  ...fileRoutes,
  ...projectRoutes,
  ...reportRoutes,
  ...settingsRoutes,
  ...taskRoutes,
  ...teamRoutes,
];
