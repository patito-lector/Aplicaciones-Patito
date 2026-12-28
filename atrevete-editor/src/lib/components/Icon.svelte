<!-- Íconos de la interfaz. Decorativos: el botón que los usa lleva el texto. -->
<script lang="ts" module>
  const PATHS = {
    desktop: 'M3 5h18v11H3zM8 20h8M12 16v4',
    tablet: 'M5 3h14v18H5zM11 18h2',
    phone: 'M7 3h10v18H7zM11 18h2',
    undo: 'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
    redo: 'm15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3',
    check: 'm5 12 5 5 9-10',
    up: 'M12 19V5M6 11l6-6 6 6',
    down: 'M12 5v14M6 13l6 6 6-6',
    copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
    trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
    expand: 'm9 6 6 6-6 6',
    list: 'M4 6h16M4 12h16M4 18h10',
    page: 'M6 3h8l4 4v14H6zM14 3v4h4',
    section: 'M3 5h18v14H3z',
    columns: 'M3 5h18v14H3zM12 5v14',
    heading: 'M6 5v14M18 5v14M6 12h12',
    text: 'M4 6h16M4 11h16M4 16h9',
    image: 'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6',
    button: 'M3 8h18v8H3zM8 12h8',
  };
  export type IconName = keyof typeof PATHS;
</script>

<script lang="ts">
  let { name }: { name: IconName } = $props();
</script>

<svg class="size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
  <path d={PATHS[name]} />
</svg>
