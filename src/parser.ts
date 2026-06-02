import mammoth from "mammoth";
import fs from "fs";
import path from "path";
import crypto from "crypto";

import {
    parse,
    HTMLElement,
} from "node-html-parser";

import {
    ParsedDocument,
    DocumentBlock,
} from "./types.js";

function createBlockId(index: number): string {
    return `b_${index
        .toString()
        .padStart(4, "0")}`;
}

function createImageHash(
    buffer: Buffer
): string {

    return crypto
        .createHash("sha1")
        .update(buffer)
        .digest("hex");
}

export async function parseDocx(
    filePath: string,
    extractedImages: string[]
): Promise<ParsedDocument> {

    const result =
        await mammoth.convertToHtml({
            path: filePath,
        });

    const imageHashMap =
        new Map<string, string>();

    const html = result.value;

    for (const imagePath of extractedImages) {

        const buffer =
            fs.readFileSync(imagePath);

        const hash =
            createImageHash(buffer);

        imageHashMap.set(
            hash,
            imagePath
        );
    }

    const root = parse(html);

    const blocks: DocumentBlock[] = [];

    let order = 0;

    let currentChapterPath: string[] =
        [];

    const elements = root.childNodes;

    for (const rawNode of elements) {

        if (
            !(rawNode instanceof HTMLElement)
        ) {
            continue;
        }

        const node: HTMLElement = rawNode;

        const tag =
            node.tagName.toLowerCase();

        // -------------------------
        // HEADINGS
        // -------------------------

        if (
            tag === "h1" ||
            tag === "h2" ||
            tag === "h3"
        ) {

            const content =
                node.text.trim();

            if (!content) {
                continue;
            }

            const level =
                Number(tag[1]);

            currentChapterPath =
                currentChapterPath.slice(
                    0,
                    level - 1
                );

            currentChapterPath[level - 1] =
                content;

            blocks.push({
                id: createBlockId(order),

                type: "heading",

                content,

                level,

                order,

                chapterPath: [
                    ...currentChapterPath,
                ],
            });

            order++;

            continue;
        }

        // -------------------------
        // PARAGRAPHS + IMAGES
        // -------------------------

        if (tag === "p") {

            // images inside paragraph
            const images =
                node.querySelectorAll("img");

            for (const _img of images) {
                console.log(node.toString());
                const src =
                    _img.getAttribute("src");

                if (!src) {
                    continue;
                }

                const base64 =
                    src.split(",")[1];

                if (!base64) {
                    continue;
                }

                const buffer =
                    Buffer.from(
                        base64,
                        "base64"
                    );

                const hash =
                    createImageHash(buffer);

                const imagePath =
                    imageHashMap.get(hash);

                if (!imagePath) {

                    console.log(
                        "IMAGE NOT FOUND"
                    );

                    continue;
                }

                blocks.push({
                    id: createBlockId(order),

                    type: "image",

                    order,

                    chapterPath: [
                        ...currentChapterPath,
                    ],

                    metadata: {
                        imageId: `img_${order}`,

                        imagePath,
                    },
                });

                order++;
            }

            // paragraph text
            const content =
                node.text.trim();

            // paragraph may contain only image
            if (!content) {
                continue;
            }

            blocks.push({
                id: createBlockId(order),

                type: "paragraph",

                content,

                order,

                chapterPath: [
                    ...currentChapterPath,
                ],
            });

            order++;

            continue;
        }

        // -------------------------
        // LISTS
        // -------------------------

        if (
            tag === "ul" ||
            tag === "ol"
        ) {

            const items =
                node
                    .querySelectorAll("li")
                    .map(
                        (
                            li: HTMLElement
                        ) =>
                            li.text.trim()
                    )
                    .filter(Boolean);

            if (items.length === 0) {
                continue;
            }

            blocks.push({
                id: createBlockId(order),

                type: "list",

                list: {
                    items,
                },

                order,

                chapterPath: [
                    ...currentChapterPath,
                ],
            });

            order++;

            continue;
        }

        // -------------------------
        // TABLES
        // -------------------------

        if (tag === "table") {

            const rows =
                node
                    .querySelectorAll("tr")
                    .map(
                        (
                            tr: HTMLElement
                        ) => {

                            return tr
                                .querySelectorAll(
                                    "td, th"
                                )
                                .map(
                                    (
                                        cell: HTMLElement
                                    ) =>
                                        cell.text.trim()
                                );
                        }
                    );

            blocks.push({
                id: createBlockId(order),

                type: "table",

                table: {
                    rows,
                },

                order,

                chapterPath: [
                    ...currentChapterPath,
                ],
            });

            order++;

            continue;
        }
    }

    // -------------------------
    // ORPHAN IMAGES
    // -------------------------

    while (
        extractedImages.length > 0
    ) {

        const imagePath =
            extractedImages.shift();

        if (!imagePath) {
            continue;
        }

        blocks.push({
            id: createBlockId(order),

            type: "image",

            order,

            chapterPath: [
                "Nezařazené obrázky",
            ],

            metadata: {
                imageId: `img_${order}`,

                imagePath,

                orphan: true,
            },
        });

        order++;
    }

    return {
        title:
            path.basename(filePath),

        blocks,
    };
}

export async function saveParsedDocument(
    document: ParsedDocument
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
        "analysis.json"
    );

    fs.writeFileSync(
        outputPath,
        JSON.stringify(
            document,
            null,
            2
        ),
        "utf-8"
    );

    console.log(
        `Saved to ${outputPath}`
    );
}