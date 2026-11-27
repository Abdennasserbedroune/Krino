// Supabase Storage rejects non-ASCII keys and only accepts the bucket's MIME types.

const CONTENT_TYPES: Record<string, string> = {
    pdf: "application/pdf",
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    doc: "application/msword",
    txt: "text/plain",
};

/** "CV Éloïse — été.pdf" -> "CV_Eloise_ete.pdf" */
export function storageName(filename: string): string {
    return filename
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .replace(/[^A-Za-z0-9._-]+/g, "_");
}

/** Derived from the extension: browsers sometimes send no type, or a wrong one. */
export function contentTypeFor(ext: string): string {
    return CONTENT_TYPES[ext];
}
