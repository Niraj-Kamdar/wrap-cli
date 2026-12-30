import fse from "fs-extra";
import path from "path";

// Build artifacts, which may exist in a source checkout of the templates
const IGNORED = ["node_modules", "build", "target", "yarn.lock"];

// Templates ship with the CLI, so creating a project needs no network
export const generateProjectTemplate = async (
  type: string,
  lang: string,
  projectDir: string
): Promise<boolean> => {
  const templatesDir = path.dirname(
    require.resolve("@polywrap/templates/package.json")
  );
  const templateDir = path.join(templatesDir, type, lang);

  await fse.copy(templateDir, path.resolve(projectDir), {
    overwrite: true,
    filter: (source: string) =>
      !IGNORED.includes(path.relative(templateDir, source)),
  });

  return true;
};
