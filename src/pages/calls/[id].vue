<route lang="json">{
  "meta": {
    "layout": "unlocked",
    "blur": false
  }
}</route>

<script setup lang="ts">
import { useSound } from "@vueuse/sound";
import { computed, onUnmounted, ref, watch } from "vue";
import { useRoute } from "vue-router";

import DialingFail from "@/assets/tone_fail.wav";
import { findCall } from "@/calls/registry";

const route = useRoute();
const id = computed(() => {
	const params = route.params as { id: string };
	return String(params.id);
});

const selectedCall = computed(() => {
	return findCall(id.value);
});

const dialFailTone = useSound(DialingFail);
let callAudio: HTMLAudioElement | undefined;

const dialing = ref(false);
const playbackError = ref(false);

function pickUp() {
	if (!callAudio) return;
	playbackError.value = false;
	dialing.value = true;
	void callAudio.play().catch(() => {
		dialing.value = false;
		playbackError.value = true;
	});
}

function hangUp() {
	dialing.value = false;
	callAudio?.pause();
	if (callAudio) callAudio.currentTime = 0;
	dialFailTone.play();
}

watch(
	selectedCall,
	(call) => {
		callAudio?.pause();
		dialFailTone.stop();
		dialing.value = false;
		playbackError.value = false;
		callAudio = call ? new Audio(call.audio) : undefined;
		callAudio?.addEventListener("ended", hangUp);
	},
	{ immediate: true },
);

onUnmounted(() => {
	callAudio?.pause();
	dialFailTone.stop();
});
</script>


<template>
  <VMain v-if="selectedCall">
    <VContainer fluid class="text-center">
      <VRow>
        <VCol cols="12">
          <VAvatar :image="selectedCall.avatar" size="256" />
        </VCol>
      </VRow>

      <VRow>
        <VCol cols="12">
          <span class="text-h6">{{ selectedCall.title }}</span>
        </VCol>
      </VRow>

      <template v-if="dialing">
        <VRow>
          <VCol cols="3">
            <VBtn icon="$call" color="error" @click="hangUp"></VBtn>
          </VCol>
          <VCol cols="3">
            <VBtn icon="$speaker"></VBtn>
          </VCol>
          <VCol cols="3">
            <VBtn icon="$vidcall"></VBtn>
          </VCol>
          <VCol cols="3">
            <VBtn icon="$text"></VBtn>
          </VCol>
        </VRow>
      </template>

      <VRow justify="center" v-else>
        <VBtn icon="$call" color="success" @click="pickUp" />
      </VRow>
      <VAlert v-if="playbackError" type="error" density="compact" class="mt-4">
        Audio could not be played.
      </VAlert>
    </VContainer>
  </VMain>

  <VMain v-else>
    <VContainer>Call not found</VContainer>
  </VMain>
</template>
