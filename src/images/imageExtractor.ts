import fs from "fs";
import path from "path";

import JSZip from "jszip";

export async function extractImages(
    docxPath: string
) {
    const content =
        fs.readFileSync(docxPath);

    const zip =
        await JSZip.loadAsync(content);

    const mediaFolder = "word/media/";

    const outputDir = path.join(
        process.cwd(),
        "src",
        "output",
        "images"
    );

    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, {
            recursive: true,
        });
    }

    const extractedImages: string[] = [];

    for (const fileName of Object.keys(
        zip.files
    )) {
        if (
            !fileName.startsWith(
                mediaFolder
            )
        ) {
            continue;
        }

        const file = zip.files[fileName];

        if (!file) {
            continue;
        }

        const buffer =
            await file.async("nodebuffer");

        const imageName =
            path.basename(fileName);

        const outputPath = path.join(
            outputDir,
            imageName
        );

        fs.writeFileSync(
            outputPath,
            buffer
        );

        extractedImages.push(outputPath);

        //       console.log(
        //         `Extracted: ${imageName}`
        //   );
    }

    return extractedImages;
}