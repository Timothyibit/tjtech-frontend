<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";


definePageMeta({
  layout: 'admin',
  middleware: ['auth', 'admin'] // Strictly requires both token AND admin Spatie role
})

const route = useRoute();
const toast = useToast();

const open = ref(false);

const links = [
  [
    {
      label: "Home",
      icon: "i-lucide-house",
      to: "/admin",
      onSelect: () => {
        open.value = false;
      },
    },
    {
      label: "Inbox",
      icon: "i-lucide-inbox",
      to: "/admin/inbox",
      badge: "4",
      onSelect: () => {
        open.value = false;
      },
    },
    {
      label: "Customers",
      icon: "i-lucide-users",
      to: "/admin/customers",
      onSelect: () => {
        open.value = false;
      },
    },
    // Added the Articles page
    {
      label: "Articles",
      icon: "i-lucide-book-open",
      to: "/admin/articles",
      onSelect: () => {
        open.value = false;
      },
    },
    {
      label: "Products",
      icon: "i-lucide-package",
      to: "/admin/products",
      onSelect: () => {
        open.value = false;
      },
    },
    // Added the FAQs page
    {
      label: "FAQs",
      icon: "i-lucide-help-circle",
      to: "/admin/faqs",
      onSelect: () => {
        open.value = false;
      },
    },
    {
      label: "Settings",
      to: "/admin/settings",
      icon: "i-lucide-settings",
      defaultOpen: true,
      type: "trigger",
      children: [
        {
          label: "General",
          to: "/admin/settings",
          exact: true,
          onSelect: () => {
            open.value = false;
          },
        },
        {
          label: "Members",
          to: "/admin/settings/members",
          onSelect: () => {
            open.value = false;
          },
        },
        {
          label: "Notifications",
          to: "/admin/settings/notifications",
          onSelect: () => {
            open.value = false;
          },
        },
        {
          label: "Security",
          to: "/admin/settings/security",
          onSelect: () => {
            open.value = false;
          },
        },
      ],
    },
  ],
  [
    {
      label: "Feedback",
      icon: "i-lucide-message-circle",
      to: "https://github.com/nuxt-ui-templates/dashboard",
      target: "_blank",
    },
    {
      label: "Help & Support",
      icon: "i-lucide-info",
      to: "https://github.com/nuxt-ui-templates/dashboard",
      target: "_blank",
    },
  ],
] satisfies NavigationMenuItem[][];

const groups = computed(() => [
  {
    id: "links",
    label: "Go to",
    items: links.flat(),
  },
  {
    id: "code",
    label: "Code",
    items: [
      {
        id: "source",
        label: "View page source",
        icon: "i-simple-icons-github",
        to: `https://github.com/nuxt-ui-templates/dashboard/blob/main/app/pages${
          route.path === "/" ? "/index" : route.path
        }.vue`,
        target: "_blank",
      },
    ],
  },
]);

onMounted(async () => {
  // Added an expiration date of 1 year so the browser actually remembers the choice
  const cookie = useCookie("cookie-consent", { maxAge: 60 * 60 * 24 * 365 });
  
  if (cookie.value === "accepted" || cookie.value === "opted-out") {
    return;
  }

  // We save the toast to a variable so we can target it for removal later
  const consentToast = toast.add({
    title: "We use first-party cookies to enhance your experience on our website.",
    duration: 0,
    close: false,
    actions: [
      {
        label: "Accept",
        color: "neutral",
        variant: "outline",
        onClick: () => {
          cookie.value = "accepted";
          toast.remove(consentToast.id); // This actually makes the banner disappear!
        },
      },
      {
        label: "Opt out",
        color: "neutral",
        variant: "ghost",
        onClick: () => {
          cookie.value = "opted-out";
          toast.remove(consentToast.id); // This dismisses it if they opt out
        },
      },
    ],
  });
});
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="default"
      v-model:open="open"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <TeamsMenu :collapsed="collapsed" />
      </template>

      <template #default="{ collapsed }">
        <UDashboardSearchButton
          :collapsed="collapsed"
          class="bg-transparent ring-default"
        />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[0]"
          orientation="vertical"
          tooltip
          popover
        />

        <UNavigationMenu
          :collapsed="collapsed"
          :items="links[1]"
          orientation="vertical"
          tooltip
          class="mt-auto"
        />
      </template>

      <template #footer="{ collapsed }">
        <!-- Wraps UserMenu to prevent SSR Hydration Mismatches -->
        <ClientOnly>
          <UserMenu :collapsed="collapsed" />
          <template #fallback>
            <!-- A smooth placeholder while the browser loads the user data -->
            <div class="flex items-center gap-2 p-1.5 w-full">
              <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse shrink-0" />
              <div v-if="!collapsed" class="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
            </div>
          </template>
        </ClientOnly>
      </template>
    </UDashboardSidebar>

    <UDashboardSearch :groups="groups" />

    <slot />

    <NotificationsSlideover />
  </UDashboardGroup>
</template>