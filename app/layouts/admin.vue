<script setup lang="ts">
import type { NavigationMenuItem } from "@nuxt/ui";
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const toast = useToast();
const { isOpen: isSidebarOpen, close: closeSidebar } = useAdminSidebar();

// Close mobile drawer when route changes
watch(() => route.fullPath, () => {
  closeSidebar();
});

const links = [
  [
    {
      label: "Home",
      icon: "i-lucide-house",
      to: "/admin",
      onSelect: () => closeSidebar()
    },
    {
      label: "Inbox",
      icon: "i-lucide-inbox",
      to: "/admin/inbox",
      badge: "4",
      onSelect: () => closeSidebar()
    },
    {
      label: "Customers",
      icon: "i-lucide-users",
      to: "/admin/customers",
      onSelect: () => closeSidebar()
    },
    {
      label: "Articles",
      icon: "i-lucide-book-open",
      to: "/admin/articles",
      onSelect: () => closeSidebar()
    },
    {
      label: "Orders",
      icon: "i-lucide-store",
      to: "/admin/orders",
      onSelect: () => closeSidebar()
    },
    {
      label: "Products",
      icon: "i-lucide-package",
      to: "/admin/products",
      onSelect: () => closeSidebar()
    },
    {
      label: "FAQs",
      icon: "i-lucide-help-circle",
      to: "/admin/faqs",
      onSelect: () => closeSidebar()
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
          onSelect: () => closeSidebar()
        },
        {
          label: "Members",
          to: "/admin/settings/members",
          onSelect: () => closeSidebar()
        },
        {
          label: "Notifications",
          to: "/admin/settings/notifications",
          onSelect: () => closeSidebar()
        },
        {
          label: "Security",
          to: "/admin/settings/security",
          onSelect: () => closeSidebar()
        }
      ]
    }
  ],
  [
    {
      label: "Documentation",
      icon: "i-lucide-book",
      to: "https://ui.nuxt.com/pro/getting-started",
      target: "_blank"
    },
    {
      label: "Help & Support",
      icon: "i-lucide-circle-help",
      to: "https://github.com/nuxt/ui",
      target: "_blank"
    }
  ]
] satisfies NavigationMenuItem[][];

const groups = computed(() => [
  {
    id: "links",
    label: "Navigation",
    items: links.flat()
  }
]);

onMounted(() => {
  const cookie = useCookie("cookie-consent");
  if (cookie.value) return;

  const consentToast = toast.add({
    title: "We use cookies to improve your experience.",
    duration: 0,
    close: false,
    actions: [
      {
        label: "Accept",
        color: "neutral",
        variant: "outline",
        onClick: () => {
          cookie.value = "accepted";
          toast.remove(consentToast.id);
        }
      },
      {
        label: "Opt out",
        color: "neutral",
        variant: "ghost",
        onClick: () => {
          cookie.value = "opted-out";
          toast.remove(consentToast.id);
        }
      }
    ]
  });
});
</script>

<template>
  <UDashboardGroup unit="rem">
    <!-- Desktop Collapsible Sidebar -->
    <UDashboardSidebar
      id="admin-desktop-sidebar"
      collapsible
      resizable
      class="bg-elevated/25 hidden lg:flex"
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
        <ClientOnly>
          <UserMenu :collapsed="collapsed" />
          <template #fallback>
            <div class="flex items-center gap-2 p-1.5 w-full">
              <div class="h-8 w-8 rounded-full bg-gray-200 dark:bg-gray-800 animate-pulse shrink-0" />
              <div v-if="!collapsed" class="h-4 w-24 bg-gray-200 dark:bg-gray-800 rounded animate-pulse" />
            </div>
          </template>
        </ClientOnly>
      </template>
    </UDashboardSidebar>

    <!-- Mobile Slideover Navigation Drawer -->
    <USlideover
      v-model:open="isSidebarOpen"
      side="left"
      title="Admin Navigation"
      :ui="{ content: 'max-w-xs w-full' }"
    >
      <template #header>
        <div class="flex items-center justify-between w-full">
          <TeamsMenu :collapsed="false" />
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-x"
            square
            aria-label="Close navigation"
            @click="closeSidebar"
          />
        </div>
      </template>

      <template #body>
        <div class="space-y-4">
          <UNavigationMenu
            :collapsed="false"
            :items="links[0]"
            orientation="vertical"
          />

          <UNavigationMenu
            :collapsed="false"
            :items="links[1]"
            orientation="vertical"
            class="mt-6 pt-4 border-t border-default"
          />
        </div>
      </template>

      <template #footer>
        <div class="w-full">
          <UserMenu :collapsed="false" />
        </div>
      </template>
    </USlideover>

    <UDashboardSearch :groups="groups" />

    <slot />

    <NotificationsSlideover />
  </UDashboardGroup>
</template>
