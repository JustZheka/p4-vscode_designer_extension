export function getDefaultWidth(type: string): number {
    const defaults: { [key: string]: number } = {
        Label: 100,
        Button: 80,
        Text: 200,
        Checkbutton: 100,
        Radiobutton: 100,
    };
    return defaults[type] || 100;
}

export function getDefaultHeight(type: string): number {
    const defaults: { [key: string]: number } = {
        Label: 25,
        Button: 30,
        Text: 100,
        Checkbutton: 25,
        Radiobutton: 25,
    };
    return defaults[type] || 25;
}
