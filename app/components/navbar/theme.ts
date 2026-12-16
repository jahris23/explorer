const KEY = 'explorer:theme';

// Apply the saved canvas before the browser paints the server HTML.
export const themeScript = `try{if(localStorage.getItem('${KEY}')==='dark')document.documentElement.dataset['theme']='dark'}catch{}`;

export function toggleTheme() {
    const { dataset } = document.documentElement;
    dataset['theme'] = dataset['theme'] === 'dark' ? 'light' : 'dark';
    try {
        localStorage.setItem(KEY, dataset['theme']);
    } catch {
        // Browsers can disable storage. Keep the choice for this page.
    }
}
