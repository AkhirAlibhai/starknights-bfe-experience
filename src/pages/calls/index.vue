<route lang="json">{
  "meta": {
    "layout": "unlocked",
    "blur": false
  }
}</route>

<script setup lang="ts">
import { computed, onUnmounted, ref } from "vue";
import { type CallDefinition } from "@/calls/call";
import { callCollections, getCallRoute, getCalls } from "@/calls/registry";
import { useCallAudio } from "@/calls/useCallAudio";

const mode = ref("bfe");
const opened = ref<string[]>([]);
const search = ref("");
const { audioRefs, audioStates, initialize, toggle, seek, stop, dispose } =
	useCallAudio();

const filteredCallLog = computed(() => {
	const sortedLog: CallDefinition[] = [...getCalls(mode.value)].sort(
		(a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
	);

	if (!search.value) return sortedLog;

	const q = search.value.toLowerCase();

	return sortedLog.filter((log) => log.title.toLowerCase().includes(q));
});

const displayTime = (time: number) => {
	const sec = Math.round(time % 60);
	const min = Math.floor(time / 60);
	return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
};

onUnmounted(dispose);
</script>

<template>
  <VMain>
    <VContainer fluid>
      <VRow>
        <VCol>
          <VTextField v-model="search" single-line clearable density="compact" rounded bg-color="#ffffff" variant="solo"
            hide-details placeholder="Search by Title" prepend-inner-icon="$search" />
        </VCol>
      </VRow>

      <VRow class="mt-2" dense>
        <VCol class="d-flex justify-center">
          <VBtnToggle v-model="mode" mandatory rounded="xl" color="primary" density="compact">
            <VBtn v-for="collection in callCollections" :key="collection.id" :value="collection.id">
              {{ collection.name }}</VBtn>
          </VBtnToggle>
        </VCol>
      </VRow>
      <VRow class="mt-4" justify="space-between">
        <VLabel>Call Logs</VLabel>
        <VBtn variant="text" color="primary" to="/calls/credits" class="px-0">Credits</VBtn>
      </VRow>

      <VRow>
        <VCol>
          <VList v-if="filteredCallLog.length" density="comfortable" rounded="xl" open-strategy="single"
            v-model:opened="opened">
            <VListGroup v-for="log in filteredCallLog" :key="log.id" :value="log.id" @click="initialize(log)">

              <template #activator="{ props }">
                <VListItem :prepend-avatar="log.avatar" :title="log.title" v-bind="props">
                  <template #subtitle>
                    <VLabel>
                      <VIcon icon="$callMissed" color="error" class="ms-2" />
                      <VIcon icon="$voicemail" color="success" />
                      {{ log.date }}
                    </VLabel>
                  </template>
                </VListItem>
              </template>
              <VCard>
                <VCardText>
                  <VRow>
                    <VCol cols="12">
                      <VSlider v-if="audioStates[log.id]" :min="0" :max="audioStates[log.id].duration"
                        :model-value="audioStates[log.id].currentTime" @update:model-value="seek(log.id, $event)"
                        hide-details class="-mt-4" density="compact" track-size="2px" thumb-size="12px"></VSlider>
                    </VCol>
                  </VRow>
                  <VRow dense>
                    <VCol cols="3">{{ displayTime(audioStates[log.id]?.currentTime || 0) }}</VCol>
                    <VCol cols="6"></VCol>
                    <VCol cols="3" class="text-right">{{ displayTime(audioStates[log.id]?.duration || 0) }}</VCol>
                  </VRow>
                  <VAlert v-if="audioStates[log.id]?.error" type="error" density="compact" class="mb-3">
                    {{ audioStates[log.id].error }}
                  </VAlert>
                  <VRow dense>
                    <VCol cols="2">
                      <VBtn v-if="audioStates[log.id]" :icon="!audioStates[log.id].playing ? '$play' : '$pause'"
                        color="white" density="compact" @click="toggle(log.id)"></VBtn>
                    </VCol>
                    <VCol cols="2">
                      <VBtn v-if="audioRefs[log.id]" :icon="audioRefs[log.id]?.muted ? '$mute' : '$speaker'"
                        color="white" density="compact" @click="audioRefs[log.id].muted = !audioRefs[log.id].muted">
                      </VBtn>
                    </VCol>
                    <VCol cols="4"></VCol>
                    <VCol cols="2" class="text-right">
                      <VBtn v-if="audioRefs[log.id]" icon="$stop" color="white" density="compact" @click="() => {
                        stop(log.id);
                      }"></VBtn>
                    </VCol>
                    <VCol cols="2" class="text-right">
                      <VBtn icon="$read" color="white" density="compact"></VBtn>
                    </VCol>
                  </VRow>
                  <VRow>
                    <VList density="comfortable">
                      <VListItem prepend-icon="$call" title="Voice Call" :to="getCallRoute(log)"></VListItem>
                      <VListItem prepend-icon="$vidcall" title="Video Call" :to="`${getCallRoute(log)}?video=true`">
                      </VListItem>
                      <VListItem prepend-icon="$text" title="Send a Message" disabled></VListItem>
                    </VList>
                  </VRow>
                </VCardText>
              </VCard>
              <VDivider />
            </VListGroup>
          </VList>
          <VCard v-else class="pa-4 text-center">
            <div>No {{ mode }} logs found.</div>
          </VCard>
        </VCol>
      </VRow>
    </VContainer>
  </VMain>
</template>
