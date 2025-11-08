<script lang="ts">
import { computed, defineComponent } from 'vue'
import type { PropType } from 'vue'
import BaseModal from '@/components/common/BaseModal.vue'
import type { ServiceSummary, ServiceVersion } from '@/types/service'
import { formatRelativeDays } from '@/utils/format'
import { getDeveloperInitials } from '@/utils/service'

interface DecoratedVersion extends ServiceVersion {
  updatedRelative: string
  tags: Array<{ name: string, isActive: boolean }>
  developer?: ServiceVersion['developer'] & { initials: string }
}

function mapTypeToTags(
  type: string,
): Array<{ name: string, isActive: boolean }> {
  const normalized = type.toUpperCase()
  const allTags = ['HTTP', 'REST']

  return allTags.map((tag) => ({
    name: tag,
    isActive: tag === normalized || (normalized === 'REST' && tag === 'REST'),
  }))
}

export default defineComponent({
  name: 'ServiceVersionsModal',
  components: {
    BaseModal,
  },
  props: {
    service: {
      type: Object as PropType<ServiceSummary>,
      required: true,
    },
  },
  emits: ['close'],
  setup(props) {
    const modalTitle = computed(
      () => `Versions (${props.service.versions.length})`,
    )

    const decoratedVersions = computed<DecoratedVersion[]>(() => {
      const versions = [...props.service.versions]

      return versions
        .sort(
          (a, b) =>
            new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
        )
        .map((version: ServiceVersion) => ({
          ...version,
          updatedRelative: formatRelativeDays(version.updated_at),
          tags: mapTypeToTags(props.service.type),
          developer: version.developer
            ? {
              ...version.developer,
              initials: getDeveloperInitials(version.developer.name),
            }
            : undefined,
        }))
    })

    return {
      decoratedVersions,
      modalTitle,
    }
  },
})
</script>

<template>
  <BaseModal
    :title="modalTitle"
    :title-size="16"
    @close="$emit('close')"
  >
    <div class="versions-modal">
      <ul
        class="versions-modal__list"
        role="list"
      >
        <li
          v-for="version in decoratedVersions"
          :key="version.id"
          class="versions-modal__item"
          role="listitem"
        >
          <div class="versions-modal__row">
            <div class="versions-modal__column versions-modal__column--version">
              <span class="versions-modal__version">v{{ version.name }}</span>
            </div>
            <div class="versions-modal__column versions-modal__column--details">
              <p class="versions-modal__description">
                {{
                  version.description ||
                    'No description provided for this version.'
                }}
              </p>
            </div>
            <div class="versions-modal__column versions-modal__column--tags">
              <span
                v-for="tag in version.tags"
                :key="tag.name"
                :class="[
                  'versions-modal__tag',
                  { 'versions-modal__tag--active': tag.isActive },
                ]"
              >
                {{ tag.name }}
              </span>
            </div>
            <div class="versions-modal__column versions-modal__column--people">
              <div
                v-if="version.developer"
                class="versions-modal__assignee"
              >
                <div class="versions-modal__assignee-avatar">
                  <img
                    v-if="version.developer.avatar"
                    :alt="version.developer.name"
                    :src="version.developer.avatar"
                  >
                  <span v-else>{{ version.developer.initials }}</span>
                </div>
                <div class="versions-modal__assignee-details">
                  <span class="versions-modal__assignee-name">
                    {{ version.developer.name }}
                  </span>
                  <span class="versions-modal__assignee-meta">
                    {{ version.updatedRelative }}
                  </span>
                </div>
              </div>
              <div
                v-else
                class="versions-modal__assignee versions-modal__assignee--unassigned"
              >
                <div class="versions-modal__assignee-avatar">
                  <span>?</span>
                </div>
                <div class="versions-modal__assignee-details">
                  <span class="versions-modal__assignee-name">Unassigned</span>
                  <span class="versions-modal__assignee-meta">
                    {{ version.updatedRelative }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </li>
      </ul>
    </div>
  </BaseModal>
</template>

<style scoped lang="scss">
.versions-modal {
  display: flex;
  flex-direction: column;
  min-height: max-content;
  overflow: hidden;
}

.versions-modal__list {
  display: flex;
  flex-direction: column;
  margin: 0;
  max-height: 60vh;
  overflow-y: auto;
  padding: 0;
}

.versions-modal__item {
  border-bottom: 1px solid #e6ebf5;
  padding: 10px 4px;

  &:last-of-type {
    border-bottom: none;
  }
}

.versions-modal__row {
  align-items: center;
  display: grid;
  gap: 16px;
  grid-template-columns: 96px 1fr auto 220px;
}

.versions-modal__column--version {
  font-weight: 600;
}

.versions-modal__version {
  color: #3c4557;
  font-size: 18px;
  font-weight: 600;
  line-height: 24px;
}

.versions-modal__description {
  color: #6f7787;
  font-size: 14px;
  line-height: 21px;
  margin: 0;
}

.versions-modal__column--tags {
  align-items: center;
  display: flex;
  gap: 2px;
}

.versions-modal__tag {
  background-color: #f8f8fa;
  border-radius: 4px;
  color: #1155cb;
  font-size: 12px;
  font-weight: 500;
  height: 20px;
  letter-spacing: 0;
  line-height: 14px;
  padding: 3px 6px 3px 6px;
  text-transform: uppercase;
}

.versions-modal__tag--active {
  background-color: #bdd3f9;
  color: #1155cb;
}

.versions-modal__column--people {
  display: flex;
  justify-content: flex-start;
  margin-left: 20px;
  overflow: hidden;
}

.versions-modal__assignee {
  align-items: center;
  display: flex;
  gap: 12px;
}

.versions-modal__assignee-avatar {
  align-items: center;
  background-color: #ffeed8;
  border-radius: 50%;
  color: #9c5b0b;
  display: flex;
  font-size: 12px;
  font-weight: 600;
  height: 36px;
  justify-content: center;
  width: 36px;

  img {
    border-radius: 50%;
    height: 100%;
    object-fit: cover;
    width: 100%;
  }
}

.versions-modal__assignee--unassigned .versions-modal__assignee-avatar {
  background-color: #eef1f8;
  color: #7a8094;
}

.versions-modal__assignee-details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.versions-modal__assignee-name {
  color: #3c4557;
  font-size: 14px;
  font-weight: 600;
}

.versions-modal__assignee-meta {
  color: #6f7787;
  font-size: 13px;
}

@media (max-width: 720px) {
  .versions-modal__row {
    grid-template-columns: 80px 1fr;
    row-gap: 12px;
  }

  .versions-modal__column--tags,
  .versions-modal__column--people {
    justify-content: flex-start;
  }
}
</style>
