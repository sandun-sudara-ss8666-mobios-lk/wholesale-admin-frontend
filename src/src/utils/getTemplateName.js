export default function getTemplateName(id) {
    if (typeof id === "string") {
        const lower = id.toLowerCase();
        if (lower.includes("black") || lower.includes("dark")) return "black";
        if (lower.includes("classic")) return "classic";
        if (lower.includes("modern")) return "modern";
        if (lower.includes("minimalist")) return "minimalist";
    }

    const num = Number(id) || Number(String(id).replace(/\D+/g, ""));
    switch (num) {
        case 1:
            return "default";
        case 2:
            return "black";
        case 3:
            return "classic";
        case 4:
            return "modern";
        case 5:
            return "minimalist";
        default:
            return "default";
    }
}