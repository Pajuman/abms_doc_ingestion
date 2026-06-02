export type BlockType =
    | "heading"
    | "paragraph"
    | "image"
    | "table"
    | "list";

export interface DocumentBlock {
    id: string;

    type: BlockType;

    order: number;

    chapterPath: string[];

    content?: string;

    level?: number;

    table?: TableData;

    list?: ListData;

    metadata?: BlockMetadata;
}

export interface ParsedDocument {
    title: string;

    blocks: DocumentBlock[];
}

export interface TableData {
    rows: string[][];
}

export interface ListData {
    items: string[];
}

export interface BlockMetadata {
    imageId?: string;

    imagePath?: string;

    orphan?: boolean;
}