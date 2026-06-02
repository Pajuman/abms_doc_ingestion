import fs from "fs";
import path from "path";

import { ImageAsset } from "./image.js";

export function saveImageAssets(
    assets: ImageAsset[]
) {
    const outputDir = path.join(
        process.cwd(),
        "src",
        "output"
    );

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, {
            recursive: true,
        });
    }

    const outputPath = path.join(
        outputDir,
        "images.json"
    );

    fs.writeFileSync(
        outputPath,
        JSON.stringify(
            assets,
            null,
            2
        ),
        "utf-8"
    );

    //   console.log(
    //       `Saved image assets to ${outputPath}`
    //   );
}