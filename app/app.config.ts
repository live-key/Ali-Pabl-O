export default defineAppConfig({
  ui: {
    colors: {
      primary: 'green',
      neutral: 'slate'
    },
    footer: {
      slots: {
        root: 'border-t border-default',
        left: 'text-sm text-muted'
      }
    }
  },
  seo: {
    siteName: 'Ali Abdaal Project'
  },
  header: {
    title: '',
    to: '/',
    logo: {
      alt: '',
      light: '',
      dark: ''
    },
    colorMode: true,
    links: [
      {
        icon: 'i-lucide-chart-spline',
        label: 'Campaigns',
        to: '/campaigns'
      },
      {
        icon: 'i-lucide-file-user',
        label: 'Apply',
        to: '/apply/'
      }
    ]
  },
  footer: {
    credits: `Built for Ali Abdaal Challenge • © ${new Date().getFullYear()}`,
    colorMode: true
  },
  toc: {
    title: 'Table of Contents',
    bottom: {
      title: 'Community',
      edit: 'https://github.com/nuxt-ui-templates/docs/edit/main/content',
      links: [{
        icon: 'i-lucide-star',
        label: 'Star on GitHub',
        to: 'https://github.com/nuxt/ui',
        target: '_blank'
      }, {
        icon: 'i-lucide-book-open',
        label: 'Nuxt UI docs',
        to: 'https://ui.nuxt.com/docs/getting-started/installation/nuxt',
        target: '_blank'
      }]
    }
  }
})
