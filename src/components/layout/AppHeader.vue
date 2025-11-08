<script lang="ts">
import { defineComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import KongKonnectLogo from '@/assets/icons/kong-konnect.svg'
import OrganisationIcon from '@/assets/icons/org.svg'
import SettingsIcon from '@/assets/icons/settings.svg'
import ProfileIcon from '@/assets/icons/profile.svg'
import { getAuthenticatedUser } from '@/utils/user'

export default defineComponent({
  name: 'AppHeader',
  setup() {
    const user = getAuthenticatedUser()
    const isMenuOpen = ref(false)
    const profileMenu = ref<HTMLElement | null>(null)
    const profileButton = ref<HTMLElement | null>(null)

    const closeMenu = () => {
      isMenuOpen.value = false
    }

    const handleClickOutside = (event: MouseEvent) => {
      if (!isMenuOpen.value) {
        return
      }

      const target = event.target as Node
      if (
        profileMenu.value?.contains(target) ||
        profileButton.value?.contains(target)
      ) {
        return
      }

      closeMenu()
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu()
      }
    }

    onMounted(() => {
      document.addEventListener('click', handleClickOutside)
      document.addEventListener('keydown', handleEscape)
    })

    onBeforeUnmount(() => {
      document.removeEventListener('click', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    })

    const toggleMenu = () => {
      isMenuOpen.value = !isMenuOpen.value
    }

    return {
      isMenuOpen,
      profileButton,
      profileIcon: ProfileIcon,
      profileMenu,
      settingsIcon: SettingsIcon,
      toggleMenu,
      user,
      KongKonnectLogo: KongKonnectLogo,
      organisationIcon: OrganisationIcon,
    }
  },
})
</script>

<template>
  <header class="app-header">
    <router-link aria-label="Konnect home" class="app-header__brand" to="/">
      <img alt="Kong logo" :src="KongKonnectLogo" />
    </router-link>

    <div class="app-header__actions">
      <nav aria-label="Primary navigation" class="app-header__nav">
        <router-link
          class="app-header__link"
          exact-active-class="is-active"
          to="/organisation"
        >
          <img alt="organisation" aria-hidden="true" :src="organisationIcon" />
          <span>Organisation</span>
        </router-link>
        <router-link
          class="app-header__link"
          exact-active-class="is-active"
          to="/settings"
        >
          <img alt="settings" aria-hidden="true" :src="settingsIcon" />
          <span>Settings</span>
        </router-link>
      </nav>

      <div class="app-header__profile">
        <button
          ref="profileButton"
          :aria-expanded="isMenuOpen"
          aria-haspopup="menu"
          class="app-header__profile-trigger"
          type="button"
          @click="toggleMenu"
        >
          <img alt="" aria-hidden="true" :src="profileIcon" />
          <span>{{ user.name }}</span>
        </button>
        <transition name="fade">
          <div
            v-if="isMenuOpen"
            ref="profileMenu"
            class="app-header__profile-menu"
            role="menu"
          >
            <p class="app-header__profile-name">
              {{ user.name }}
            </p>
            <p class="app-header__profile-email">
              {{ user.email }}
            </p>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>

<style scoped lang="scss">
.app-header {
  align-items: center;
  background: linear-gradient(180deg, #09224f 0%, #073382 100%);
  border-bottom: 1px solid rgba(17, 24, 39, 0.08);
  color: #1f2a3d;
  display: flex;
  height: 70px;
  justify-content: space-between;
  left: 0;
  position: fixed;
  right: 0;
  top: 0;
  z-index: 30;
}

.app-header__brand {
  align-items: center;
  display: flex;
  padding: 0 12px;
}

.app-header__actions {
  align-items: center;
  display: flex;
  height: 100%;
}

.app-header__nav {
  align-items: center;
  display: flex;
  height: 100%;
  width: 100%;
}

.app-header__link {
  align-items: center;
  color: #ffffff;
  display: flex;
  font-size: 15px;
  font-weight: 600;
  gap: 8px;
  height: 100%;
  justify-content: center;
  line-height: 100%;
  padding: 10px 16px;
  width: 144px;

  img {
    height: 20px;
    width: 20px;
  }
}

.app-header__link.is-active {
  background-color: rgba(20, 86, 203, 0.15);
}

.app-header__link:hover {
  background-color: rgba(20, 86, 203, 0.08);
  text-decoration: none;
}

.app-header__profile {
  height: 100%;
  position: relative;
  width: 100%;
}

.app-header__profile-trigger {
  align-items: center;
  background-color: #072863;
  border: none;
  color: #ffffff;
  cursor: pointer;
  display: flex;
  font-size: 15px;
  font-weight: 500;
  gap: 8px;
  height: 100%;
  padding: 0 20px;
  width: 100%;

  img {
    height: 20px;
    width: 20px;
  }
}

.app-header__profile-menu {
  background-color: #ffffff;
  border: 1px solid rgba(17, 24, 39, 0.08);
  border-radius: 16px;
  box-shadow: 0 18px 40px rgba(20, 86, 203, 0.12);
  min-width: 220px;
  padding: 16px 20px;
  position: absolute;
  right: 0;
  top: 100%;
  z-index: 12;
}

.app-header__profile-name {
  color: #1f2a3d;
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 4px;
}

.app-header__profile-email {
  color: #6f7787;
  font-size: 13px;
  margin: 0 0 4px;
}

@media (max-width: 840px) {
  .app-header {
    gap: 20px;
    padding: 0 20px;
  }

  .app-header__actions {
    gap: 20px;
  }
}

@media (max-width: 640px) {
  .app-header {
    flex-wrap: wrap;
    height: auto;
    padding: 16px;
  }

  .app-header__actions {
    justify-content: space-between;
    width: 100%;
  }
}
</style>
