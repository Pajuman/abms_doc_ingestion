import path from "path";

import { ImageAsset } from "./image.js";

export function buildImageAssets(
    imagePaths: string[]
): ImageAsset[] {
    return imagePaths.map(
        (imagePath, index) => {
            return {
                imageId: `img_${index
                    .toString()
                    .padStart(4, "0")}`,

                imagePath,

                fileName:
                    path.basename(imagePath),
            };
        }
    );
}