import path from "path";

import {
    parseDocx,
    saveParsedDocument,
} from "./parser.js";
import { extractImages } from "./images/imageExtractor.js";

import { buildImageAssets } from "./images/imageAssetBuilder.js";

import { saveImageAssets } from "./images/imageAssetSaver.js";

async function main() {
    const documentPath = path.join(
        process.cwd(),
        "documents",
        "analysis.docx"
    );

    const extractedImages =
        await extractImages(
            documentPath
        );

    const imageAssets =
        buildImageAssets(
            extractedImages
        );

    saveImageAssets(imageAssets);



    const parsedDocument =
        await parseDocx(
            documentPath,
            extractedImages
        );


    //   console.log(
    //       JSON.stringify(parsedDocument, null, 2)
    //   );

    await saveParsedDocument(parsedDocument);
}

main();