<script lang="ts">
import { computed, defineComponent, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import PackageStepIndicator from './PackageStepIndicator.vue'
import type { PackageStep } from './PackageStepIndicator.vue'
import PackageSummaryCard from './PackageSummaryCard.vue'
import { useServicePackageStore } from '@/stores/servicePackages'
import { useServiceCatalogStore } from '@/stores/serviceCatalog'
import type { DraftServicePackage } from '@/types/service-package'

interface ServiceListItem {
  id: string
  name: string
  description: string
  type: string
}

function createOwnerId(): string {
  return `owner_${Math.random().toString(36).slice(2, 8)}`
}

export default defineComponent({
  name: 'ServicePackageBuilder',
  components: {
    PackageStepIndicator,
    PackageSummaryCard,
  },
  setup() {
    const router = useRouter()
    const packageStore = useServicePackageStore()
    const serviceStore = useServiceCatalogStore()
    const { items, loading } = storeToRefs(serviceStore)

    if (!serviceStore.items.length) {
      serviceStore.loadServices().catch(() => {})
    }

    const steps: PackageStep[] = [
      {
        id: 'details',
        title: 'Package details',
        description: 'Provide a name, description, and intended runtime.',
      },
      {
        id: 'composition',
        title: 'Compose package',
        description: 'Select the services that belong to this package.',
      },
      {
        id: 'ownership',
        title: 'Review & publish',
        description: 'Assign owners, review selections, and create the package.',
      },
    ]

    const activeStep = ref(0)
    const creationState = ref<'draft' | 'success'>('draft')
    const createdPackageId = ref<string | null>(null)

    const form = reactive({
      name: '',
      description: '',
      serviceType: 'REST',
      visibility: 'internal',
      runtime: 'Shared runtime',
      selectedServices: [] as string[],
      owners: [
        {
          id: createOwnerId(),
          name: '',
          email: '',
        },
      ],
      notifyTeam: true,
      notes: '',
    })

    const serviceQuery = ref('')
    const fieldErrors = reactive<Record<string, string>>({})

    const availableServices = computed<ServiceListItem[]>(() =>
      items.value.map((service) => ({
        id: service.id,
        name: service.name,
        description: service.description,
        type: service.type,
      })),
    )

    const filteredServices = computed(() => {
      const query = serviceQuery.value.trim().toLowerCase()

      if (!query) {
        return availableServices.value
      }

      return availableServices.value.filter(
        (service) =>
          service.name.toLowerCase().includes(query) ||
          service.description.toLowerCase().includes(query) ||
          service.type.toLowerCase().includes(query),
      )
    })

    const selectedServiceDetails = computed(() =>
      form.selectedServices
        .map((id) => availableServices.value.find((service) => service.id === id))
        .filter((service): service is ServiceListItem => Boolean(service)),
    )

    const summaryOwners = computed(() =>
      form.owners
        .filter((owner) => owner.name.trim() || owner.email.trim())
        .map((owner) => ({ ...owner })),
    )

    const canGoBack = computed(() => activeStep.value > 0)
    const isLastStep = computed(() => activeStep.value === steps.length - 1)

    function setError(field: string, message: string) {
      fieldErrors[field] = message
    }

    function clearError(field: string) {
      delete fieldErrors[field]
    }

    function validateStep(stepIndex: number): boolean {
      let valid = true

      if (stepIndex === 0) {
        if (!form.name.trim()) {
          setError('name', 'Package name is required')
          valid = false
        } else {
          clearError('name')
        }

        if (form.description.trim().length < 20) {
          setError('description', 'Provide at least 20 characters')
          valid = false
        } else {
          clearError('description')
        }
      }

      if (stepIndex === 1) {
        if (!form.selectedServices.length) {
          setError('selectedServices', 'Select at least one service to continue')
          valid = false
        } else {
          clearError('selectedServices')
        }
      }

      if (stepIndex === 2) {
        const ownerErrors: string[] = []
        form.owners.forEach((owner, index) => {
          const prefix = `owner-${index}`
          if (!owner.name.trim()) {
            setError(`${prefix}-name`, 'Owner name is required')
            ownerErrors.push(prefix)
            valid = false
          } else {
            clearError(`${prefix}-name`)
          }

          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(owner.email.trim())) {
            setError(`${prefix}-email`, 'Enter a valid email address')
            ownerErrors.push(prefix)
            valid = false
          } else {
            clearError(`${prefix}-email`)
          }
        })

        if (!form.owners.length) {
          setError('owners', 'Add at least one owner')
          valid = false
        } else if (!ownerErrors.length) {
          clearError('owners')
        }
      }

      return valid
    }

    function goToStep(stepIndex: number) {
      activeStep.value = Math.min(Math.max(stepIndex, 0), steps.length - 1)
    }

    function handleNext() {
      if (validateStep(activeStep.value)) {
        goToStep(activeStep.value + 1)
      }
    }

    function handleBack() {
      if (canGoBack.value) {
        goToStep(activeStep.value - 1)
      }
    }

    function addOwnerRow() {
      form.owners.push({
        id: createOwnerId(),
        name: '',
        email: '',
      })
    }

    function removeOwnerRow(index: number) {
      if (form.owners.length === 1) {
        form.owners[index].name = ''
        form.owners[index].email = ''
        return
      }

      form.owners.splice(index, 1)
    }

    function toggleServiceSelection(serviceId: string) {
      if (form.selectedServices.includes(serviceId)) {
        form.selectedServices = form.selectedServices.filter((id) => id !== serviceId)
      } else {
        form.selectedServices.push(serviceId)
      }
    }

    function handleSubmit() {
      const allValid = steps.every((_, index) => validateStep(index))

      if (!allValid) {
        goToStep(steps.findIndex((_, index) => !validateStep(index)))
        return
      }

      const payload: DraftServicePackage = {
        name: form.name.trim(),
        description: form.description.trim(),
        serviceType: form.serviceType,
        visibility: form.visibility as DraftServicePackage['visibility'],
        runtime: form.runtime,
        owners: form.owners.map((owner) => ({
          id: owner.id,
          name: owner.name.trim(),
          email: owner.email.trim(),
        })),
        serviceIds: [...form.selectedServices],
        notifyTeam: form.notifyTeam,
        notes: form.notes.trim() || undefined,
      }

      const created = packageStore.createPackage(payload)
      createdPackageId.value = created.id
      creationState.value = 'success'
    }

    function handleReturnHome() {
      router.push({ name: 'home' }).catch(() => {})
    }

    function handleCreateAnother() {
      creationState.value = 'draft'
      createdPackageId.value = null
      activeStep.value = 0
      Object.assign(form, {
        name: '',
        description: '',
        serviceType: 'REST',
        visibility: 'internal',
        runtime: 'Shared runtime',
        selectedServices: [] as string[],
        owners: [
          {
            id: createOwnerId(),
            name: '',
            email: '',
          },
        ],
        notifyTeam: true,
        notes: '',
      })
      serviceQuery.value = ''
      Object.keys(fieldErrors).forEach((key) => delete fieldErrors[key])
    }

    const createdPackage = computed(() =>
      createdPackageId.value
        ? packageStore.packages.find((pkg) => pkg.id === createdPackageId.value) || null
        : null,
    )

    const createdPackageServices = computed(() => {
      if (!createdPackage.value) {
        return []
      }

      return createdPackage.value.serviceIds
        .map((id) => availableServices.value.find((service) => service.id === id))
        .filter((service): service is ServiceListItem => Boolean(service))
    })

    return {
      activeStep,
      addOwnerRow,
      availableServices,
      canGoBack,
      createdPackage,
      createdPackageServices,
      creationState,
      fieldErrors,
      filteredServices,
      form,
      handleBack,
      handleCreateAnother,
      handleNext,
      handleReturnHome,
      handleSubmit,
      loading,
      removeOwnerRow,
      selectedServiceDetails,
      serviceQuery,
      steps,
      summaryOwners,
      toggleServiceSelection,
      isLastStep,
    }
  },
})
</script>

<template>
  <div
    v-if="creationState === 'draft'"
    class="package-builder"
  >
    <aside class="package-builder__sidebar">
      <PackageStepIndicator
        :current-step="activeStep"
        :steps="steps"
      />
    </aside>

    <main class="package-builder__main">
      <form
        class="package-form"
        @submit.prevent="handleSubmit"
      >
        <section
          v-show="activeStep === 0"
          class="package-form__section"
        >
          <header>
            <h2>Package details</h2>
            <p>Introduce your service package with a descriptive summary.</p>
          </header>

          <div
            class="form-field"
            :class="{ 'form-field--error': fieldErrors.name }"
          >
            <label for="package-name">Package name</label>
            <input
              id="package-name"
              v-model="form.name"
              maxlength="80"
              name="package-name"
              placeholder="e.g. Payments Core"
              type="text"
            >
            <p
              v-if="fieldErrors.name"
              class="form-field__error"
            >
              {{ fieldErrors.name }}
            </p>
          </div>

          <div
            class="form-field"
            :class="{ 'form-field--error': fieldErrors.description }"
          >
            <label for="package-description">Description</label>
            <textarea
              id="package-description"
              v-model="form.description"
              maxlength="360"
              name="package-description"
              placeholder="Summarize the purpose of this package for consumers"
              rows="4"
            />
            <p
              v-if="fieldErrors.description"
              class="form-field__error"
            >
              {{ fieldErrors.description }}
            </p>
          </div>

          <div class="form-grid">
            <div class="form-field">
              <label for="package-type">Service type</label>
              <select
                id="package-type"
                v-model="form.serviceType"
              >
                <option value="REST">
                  REST
                </option>
                <option value="HTTP">
                  HTTP
                </option>
                <option value="GRPC">
                  gRPC
                </option>
                <option value="SOAP">
                  SOAP
                </option>
              </select>
            </div>

            <div class="form-field">
              <label for="package-runtime">Runtime</label>
              <select
                id="package-runtime"
                v-model="form.runtime"
              >
                <option value="Shared runtime">
                  Shared runtime
                </option>
                <option value="Dedicated runtime">
                  Dedicated runtime
                </option>
              </select>
            </div>

            <fieldset class="form-field">
              <legend>Visibility</legend>
              <label class="radio-option">
                <input
                  v-model="form.visibility"
                  name="visibility"
                  type="radio"
                  value="internal"
                >
                Internal
              </label>
              <label class="radio-option">
                <input
                  v-model="form.visibility"
                  name="visibility"
                  type="radio"
                  value="external"
                >
                External (published to partners)
              </label>
            </fieldset>
          </div>
        </section>

        <section
          v-show="activeStep === 1"
          class="package-form__section"
        >
          <header>
            <h2>Compose package</h2>
            <p>Select the services that will be bundled into this package.</p>
          </header>

          <div class="form-field form-field--search">
            <label for="service-search">Search services</label>
            <input
              id="service-search"
              v-model="serviceQuery"
              name="service-search"
              placeholder="Filter by name or type"
              type="search"
            >
          </div>

          <div
            class="service-selector"
            :class="{ 'service-selector--error': fieldErrors.selectedServices }"
          >
            <p v-if="loading">
              Loading services…
            </p>
            <template v-else>
              <p
                v-if="!filteredServices.length"
                class="service-selector__empty"
              >
                No services match your search.
              </p>
              <ul
                v-else
                class="service-selector__list"
              >
                <li
                  v-for="service in filteredServices"
                  :key="service.id"
                  class="service-selector__item"
                >
                  <label>
                    <input
                      :checked="form.selectedServices.includes(service.id)"
                      type="checkbox"
                      :value="service.id"
                      @change="toggleServiceSelection(service.id)"
                    >
                    <div class="service-selector__details">
                      <span class="service-selector__name">{{ service.name }}</span>
                      <span class="service-selector__type">{{ service.type }}</span>
                      <span class="service-selector__description">{{ service.description }}</span>
                    </div>
                  </label>
                </li>
              </ul>
            </template>
          </div>

          <p
            v-if="fieldErrors.selectedServices"
            class="form-field__error"
          >
            {{ fieldErrors.selectedServices }}
          </p>
        </section>

        <section
          v-show="activeStep === 2"
          class="package-form__section"
        >
          <header>
            <h2>Ownership & review</h2>
            <p>Assign responsible owners and capture any rollout notes.</p>
          </header>

          <div class="owners">
            <div
              v-for="(owner, index) in form.owners"
              :key="owner.id"
              class="owners__row"
            >
              <div
                class="form-field"
                :class="{ 'form-field--error': fieldErrors[`owner-${index}-name`] }"
              >
                <label :for="`owner-name-${index}`">Owner name</label>
                <input
                  :id="`owner-name-${index}`"
                  v-model="owner.name"
                  placeholder="e.g. Alex Johnson"
                  type="text"
                >
                <p
                  v-if="fieldErrors[`owner-${index}-name`]"
                  class="form-field__error"
                >
                  {{ fieldErrors[`owner-${index}-name`] }}
                </p>
              </div>

              <div
                class="form-field"
                :class="{ 'form-field--error': fieldErrors[`owner-${index}-email`] }"
              >
                <label :for="`owner-email-${index}`">Owner email</label>
                <input
                  :id="`owner-email-${index}`"
                  v-model="owner.email"
                  placeholder="name@example.com"
                  type="email"
                >
                <p
                  v-if="fieldErrors[`owner-${index}-email`]"
                  class="form-field__error"
                >
                  {{ fieldErrors[`owner-${index}-email`] }}
                </p>
              </div>

              <button
                class="owners__delete"
                type="button"
                @click="removeOwnerRow(index)"
              >
                Remove
              </button>
            </div>

            <button
              class="owners__add"
              type="button"
              @click="addOwnerRow"
            >
              + Add owner
            </button>
          </div>

          <div class="form-field">
            <label for="package-notes">Rollout notes (optional)</label>
            <textarea
              id="package-notes"
              v-model="form.notes"
              maxlength="280"
              name="package-notes"
              placeholder="Document rollout or communication notes for your team"
              rows="3"
            />
          </div>

          <label class="checkbox-option">
            <input
              v-model="form.notifyTeam"
              type="checkbox"
            >
            Notify service package subscribers when this publishes
          </label>
        </section>

        <footer class="package-form__actions">
          <button
            class="btn btn--ghost"
            :disabled="!canGoBack"
            type="button"
            @click="handleBack"
          >
            Back
          </button>

          <div class="package-form__actions-primary">
            <button
              v-if="!isLastStep"
              class="btn btn--primary"
              type="button"
              @click="handleNext"
            >
              Continue
            </button>
            <button
              v-else
              class="btn btn--primary"
              type="submit"
            >
              Create package
            </button>
          </div>
        </footer>
      </form>
    </main>

    <PackageSummaryCard
      class="package-builder__summary"
      :description="form.description || 'Add a description to help consumers understand the package.'"
      :name="form.name || 'Package name pending'"
      :notes="form.notes"
      :owners="summaryOwners"
      :runtime="form.runtime"
      :service-type="form.serviceType"
      :services="selectedServiceDetails"
      :visibility="form.visibility === 'internal' ? 'Internal' : 'External'"
    />
  </div>

  <div
    v-else
    class="package-builder__result"
  >
    <div
      v-if="createdPackage"
      class="package-builder__result-card"
    >
      <h2>Service package created</h2>
      <p>
        <strong>{{ createdPackage.name }}</strong>
        is ready. You can return to the catalog or continue refining packages.
      </p>

      <PackageSummaryCard
        :description="createdPackage.description"
        :name="createdPackage.name"
        :notes="createdPackage.notes || ''"
        :owners="createdPackage.owners"
        :runtime="createdPackage.runtime"
        :service-type="createdPackage.serviceType"
        :services="createdPackageServices"
        :visibility="createdPackage.visibility === 'internal' ? 'Internal' : 'External'"
      />

      <div class="package-builder__result-actions">
        <button
          class="btn btn--primary"
          type="button"
          @click="handleReturnHome"
        >
          Return to Service Hub
        </button>
        <button
          class="btn btn--ghost"
          type="button"
          @click="handleCreateAnother"
        >
          Create another package
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.package-builder {
  display: grid;
  gap: 24px;
  grid-template-columns: 260px minmax(0, 1fr) 320px;
  padding: 16px 0 48px;
}

.package-builder__sidebar {
  background-color: #f6f8fb;
  border-radius: 20px;
  padding: 24px 20px;
}

.package-builder__main {
  background: #ffffff;
  border-radius: 24px;
  box-shadow: 0 14px 48px rgba(15, 40, 80, 0.08);
  padding: 32px 36px;
}

.package-builder__summary {
  align-self: start;
}

.package-form {
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.package-form__section {
  display: flex;
  flex-direction: column;
  gap: 20px;

  header {
    display: flex;
    flex-direction: column;
    gap: 6px;

    h2 {
      color: #3c4557;
      font-size: 18px;
      font-weight: 600;
      margin: 0;
    }

    p {
      color: #6f7787;
      font-size: 14px;
      line-height: 21px;
      margin: 0;
    }
  }
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 8px;

  label,
  legend {
    color: #3c4557;
    font-size: 13px;
    font-weight: 600;
  }

  input,
  textarea,
  select {
    border: 1px solid #d6dae5;
    border-radius: 10px;
    font-family: 'Inter', sans-serif;
    font-size: 14px;
    padding: 10px 12px;
    transition: border-color 0.2s ease, box-shadow 0.2s ease;
  }

  input:focus,
  textarea:focus,
  select:focus {
    border-color: #1456cb;
    box-shadow: 0 0 0 3px rgba(20, 86, 203, 0.12);
    outline: none;
  }
}

.form-field--error input,
.form-field--error textarea,
.form-field--error select,
.service-selector--error {
  border-color: #eb5757 !important;
}

.form-field__error {
  color: #eb5757;
  font-size: 12px;
}

.form-field--search label {
  font-weight: 500;
}

.form-grid {
  display: grid;
  gap: 20px;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.radio-option,
.checkbox-option {
  align-items: center;
  color: #3c4557;
  display: flex;
  font-size: 14px;
  gap: 10px;
}

.service-selector {
  border: 1px solid #dfe3ed;
  border-radius: 16px;
  max-height: 340px;
  overflow: hidden;
}

.service-selector__list {
  display: flex;
  flex-direction: column;
  gap: 0;
  list-style: none;
  margin: 0;
  max-height: 340px;
  overflow-y: auto;
  padding: 0;
}

.service-selector__item {
  border-bottom: 1px solid #eef1f8;
  padding: 14px 18px;

  &:last-of-type {
    border-bottom: none;
  }

  label {
    align-items: flex-start;
    display: flex;
    gap: 14px;
  }

  input[type='checkbox'] {
    margin-top: 4px;
  }
}

.service-selector__details {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.service-selector__name {
  color: #3c4557;
  font-weight: 600;
}

.service-selector__type {
  color: #1456cb;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.service-selector__description {
  color: #6f7787;
  font-size: 13px;
  line-height: 18px;
}

.service-selector__empty {
  color: #6f7787;
  font-size: 13px;
  margin: 12px 16px;
}

.owners {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.owners__row {
  align-items: flex-end;
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)) auto;
}

.owners__delete {
  background: none;
  border: none;
  color: #eb5757;
  cursor: pointer;
  font-weight: 600;
  padding: 8px 0;
}

.owners__add {
  align-self: flex-start;
  background: none;
  border: 1px dashed #a6c6ff;
  border-radius: 8px;
  color: #1456cb;
  cursor: pointer;
  font-weight: 600;
  padding: 8px 12px;
}

.package-form__actions {
  align-items: center;
  display: flex;
  justify-content: space-between;
  padding-top: 12px;
}

.package-form__actions-primary {
  display: flex;
  gap: 12px;
}

.btn {
  border-radius: 999px;
  font-size: 14px;
  font-weight: 600;
  padding: 10px 20px;
}

.btn--primary {
  background-color: #1456cb;
  border: none;
  color: #ffffff;
  cursor: pointer;
}

.btn--ghost {
  background: none;
  border: 1px solid #d6dae5;
  color: #3c4557;
  cursor: pointer;
}

.btn[disabled] {
  cursor: not-allowed;
  opacity: 0.5;
}

.package-builder__result {
  align-items: center;
  display: flex;
  justify-content: center;
  min-height: 60vh;
}

.package-builder__result-card {
  background: #ffffff;
  border-radius: 24px;
  box-shadow: 0 20px 50px rgba(15, 40, 80, 0.12);
  display: flex;
  flex-direction: column;
  gap: 24px;
  max-width: 720px;
  padding: 32px;
  text-align: left;

  h2 {
    color: #3c4557;
    font-size: 24px;
    margin: 0;
  }

  p {
    color: #6f7787;
    font-size: 15px;
    margin: 0;
  }
}

.package-builder__result-actions {
  display: flex;
  gap: 16px;
}

@media (max-width: 1200px) {
  .package-builder {
    grid-template-columns: 220px minmax(0, 1fr);
  }

  .package-builder__summary {
    display: none;
  }
}

@media (max-width: 900px) {
  .package-builder {
    grid-template-columns: minmax(0, 1fr);
  }

  .package-builder__sidebar {
    order: -1;
  }
}
</style>
