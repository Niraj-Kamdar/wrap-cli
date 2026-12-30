import { BuildStrategy } from "../BuildStrategy";
import { displayPath, runCommand } from "../../system";
import { logActivity } from "../../logging";
import { intlMsg } from "../../intl";
import { BuildManifestConfig } from "../../project";

import path from "path";

export class LocalBuildStrategy extends BuildStrategy<void> {
  getStrategyName(): string {
    return "local";
  }

  public async buildSources(): Promise<void> {
    const run = async () => {
      const bindLanguage = await this.project.getBuildLanguage();

      const buildManifest = await this.project.getBuildManifest();
      const buildManifestConfig = buildManifest.config as BuildManifestConfig;

      if (buildManifestConfig.polywrap_module) {
        const polywrapModuleDir = buildManifestConfig.polywrap_module.dir;
        const polywrapModuleFilePath =
          buildManifestConfig.polywrap_module.moduleFilePath;
        const manifestDir = path.resolve(this.project.getManifestDir());
        const customScript = bindLanguage.startsWith("wasm")
          ? buildManifest.strategies?.local?.scriptPath
          : undefined;
        const scriptPath = customScript
          ? path.resolve(manifestDir, customScript)
          : path.join(
              __dirname,
              "../../defaults/build-strategies",
              bindLanguage,
              this.getStrategyName(),
              "local.sh"
            );

        const linkedPackages = (buildManifest.linked_packages || [])
          .map(
            (pkg: { name: string; path: string }) =>
              `${pkg.name}=${path.resolve(manifestDir, pkg.path)}`
          )
          .join("\n");

        await logActivity(
          this.project.logger,
          intlMsg.lib_helpers_buildText(),
          intlMsg.lib_helpers_buildError(),
          intlMsg.lib_helpers_buildWarning(),
          async (logger) => {
            if (customScript) {
              await runCommand("chmod", ["+x", `"${scriptPath}"`], logger);
            }

            const scriptArgs = [
              polywrapModuleDir,
              this.outputDir,
              // TODO: this is an arg for JS wraps only. This should be
              // removed in favor of a more general sources passing solution
              polywrapModuleFilePath,
            ].map((arg) => `"${arg}"`);

            try {
              return await runCommand(
                customScript ? `"${scriptPath}"` : `sh "${scriptPath}"`,
                scriptArgs,
                logger,
                { POLYWRAP_LINKED_PACKAGES: linkedPackages },
                manifestDir
              );
            } catch (e) {
              throw new Error(
                `${e.stderr || e.message || e}\n${intlMsg.lib_helpers_nativeBuildHint()}`
              );
            }
          }
        );
      }
    };

    const args = {
      path: displayPath(this.outputDir),
    };
    return await logActivity<void>(
      this.project.logger,
      intlMsg.lib_helpers_copyText(args),
      intlMsg.lib_helpers_copyError(args),
      intlMsg.lib_helpers_copyWarning(args),
      async () => {
        return await run();
      }
    );
  }
}
