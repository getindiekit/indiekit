import { styleText } from "node:util";

import create from "base-create";
import prompts from "prompts";

import { SetupCancelledError } from "./lib/errors.js";
import { getFiles } from "./lib/files.js";
import { getPackageValues } from "./lib/package.js";
import { setupPrompts } from "./lib/setup-prompts.js";
import package_ from "./package.json" with { type: "json" };

const nodeVersion = ">=24";

/**
 * Ask setup questions, then create an Indiekit server from the answers
 * @returns {Promise<void>}
 */
export async function init() {
  const { log } = console;
  const bugsUrl = styleText("cyan", package_.bugs.url);
  const nameVersion = styleText(
    "white",
    `(${package_.name} v${package_.version})`,
  );

  log(`\n${styleText("bold", "Welcome to Indiekit!")} ${nameVersion}`);
  log(`If you encounter a problem, visit ${bugsUrl} to file a new issue.\n`);
  log(`${styleText("green", ">")} ${styleText("white", "Gathering details…")}`);

  // Ask setup questions
  //
  // Without `onCancel`, cancelling resolves with whatever has been answered so
  // far, so a cancelled run carries on and scaffolds using empty answers.
  const setup = /** @type {SetupAnswers} */ (
    await prompts(setupPrompts, {
      onCancel() {
        throw new SetupCancelledError();
      },
    })
  );

  // Get values for package.json based on answers
  const { config, dependencies } = await getPackageValues(setup);

  // Get files to be generated
  const files = await getFiles(setup);

  create({
    dependencies,
    files,
    package: {
      description: `Indiekit server for ${setup.me}`,
      keywords: ["indiekit", "indieweb"],
      scripts: {
        start: "indiekit serve",
      },
      engines: {
        node: nodeVersion,
      },
      type: "module",
      indiekit: config,
    },
    skipGitignore: true,
  });
}

/**
 * @import { SetupAnswers } from "./lib/setup-prompts.js"
 */
