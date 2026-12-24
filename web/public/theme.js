// Runs before the page is drawn so the saved look does not flash.
document.documentElement.dataset.theme = localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
if (localStorage.getItem('collapsed') === '1') document.documentElement.classList.add('collapsed');
