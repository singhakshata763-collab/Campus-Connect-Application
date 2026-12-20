<template>
  <AdminLayout>
    <PageBreadcrumb :pageTitle="currentPageTitle" />

    <div
      class="min-h-[480px] rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/[0.03]"
    >
      <!-- ============ LIST VIEW ============ -->
      <div v-if="!selected">
        <div
          class="flex items-center border-b border-gray-200 px-5 py-3 dark:border-gray-800"
        >
          <h3 class="text-sm font-semibold text-gray-800 dark:text-white/90">
            Experts you can connect with
          </h3>
        </div>

        <div v-if="loading" class="p-10 text-center text-sm text-gray-400">
          Loading experts...
        </div>

        <div v-else-if="error" class="p-10 text-center text-sm text-error-500">
          {{ error }}
          <button class="ml-2 underline" @click="loadExpertise">Try again</button>
        </div>

        <div
          v-else-if="!expertiseList.length"
          class="p-10 text-center text-sm text-gray-400"
        >
          No experts have been added yet.
        </div>

        <div v-else>
          <!-- Search -->
          <div class="px-5 pt-5">
            <input
              v-model="searchQuery"
              type="text"
              autocomplete="off"
              placeholder="Search experts by specialization, name, role or city..."
              class="h-11 w-full rounded-lg border border-gray-300 bg-white px-4 text-sm text-gray-800 placeholder:text-gray-400 focus:border-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-700 dark:bg-white/[0.03] dark:text-white/90"
            />
          </div>

          <div
            v-if="filteredExperts.length"
            class="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <div
              v-for="exp in filteredExperts"
              :key="exp.id"
              class="flex flex-col items-center rounded-xl border border-gray-200 p-5 text-center dark:border-gray-800"
            >
              <img
                v-if="exp.photo_url"
                :src="API_ORIGIN + exp.photo_url"
                :alt="exp.name"
                class="h-28 w-28 rounded-full object-cover"
              />
              <div
                v-else
                class="flex h-28 w-28 items-center justify-center rounded-full bg-brand-500 text-3xl font-semibold text-white"
              >
                {{ exp.name?.charAt(0) }}
              </div>

              <h4 class="mt-4 text-base font-semibold text-gray-800 dark:text-white/90">
                {{ exp.name }}
              </h4>
              <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ exp.role || exp.domain }}</p>

              <button
                class="mt-4 w-full rounded-lg bg-brand-500 px-4 py-2 text-sm font-medium text-white hover:bg-brand-600"
                @click="openExpert(exp)"
              >
                Read More
              </button>
            </div>
          </div>

          <p v-else class="p-10 text-center text-sm text-gray-400">
            No experts match your search.
          </p>
        </div>
      </div>

      <!-- ============ DETAIL + MESSAGE VIEW ============ -->
      <div v-else>
        <div
          class="flex items-center gap-3 border-b border-gray-200 px-5 py-3 dark:border-gray-800"
        >
          <button
            class="text-sm text-gray-500 hover:text-gray-800 dark:hover:text-white"
            @click="closeExpert"
          >
            &larr; Back to experts
          </button>
        </div>

        <div class="mx-auto max-w-4xl space-y-8 p-6">
          <!-- Header: photo + name & specialization -->
          <div class="flex flex-col items-center gap-6 sm:flex-row">
            <img
              v-if="selected.photo_url"
              :src="API_ORIGIN + selected.photo_url"
              :alt="selected.name"
              class="h-36 w-36 flex-shrink-0 rounded-full object-cover"
            />
            <div
              v-else
              class="flex h-36 w-36 flex-shrink-0 items-center justify-center rounded-full bg-brand-500 text-5xl font-semibold text-white"
            >
              {{ selected.name?.charAt(0) }}
            </div>

            <div class="min-w-0 text-center sm:text-left">
              <h2 class="text-2xl font-bold text-gray-800 dark:text-white/90">
                {{ selected.name }}
              </h2>
              <p
                v-if="selected.domain"
                class="mt-2 inline-block rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-500 dark:bg-brand-500/15"
              >
                {{ selected.domain }}
              </p>
              <p
                v-if="selected.role || selected.city"
                class="mt-2 text-sm text-gray-500 dark:text-gray-400"
              >
                {{ [selected.role, selected.city].filter(Boolean).join(" · ") }}
              </p>
            </div>
          </div>

          <!-- About / description -->
          <div class="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
            <h4 class="text-sm font-semibold text-gray-800 dark:text-white/90">
              About
            </h4>
            <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-gray-600 dark:text-gray-400">
              {{ selected.about || "No description added yet." }}
            </p>
          </div>

          <!-- Message form -->
          <form class="space-y-5" @submit.prevent="sendMessage">
            <div>
              <label class="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-400">
                Write your message
              </label>
              <div class="mb-2 flex flex-wrap gap-2">
  <button type="button" @click="makeBold" class="rounded-lg border border-gray-300 px-3 py-1 text-sm dark:border-gray-700 dark:text-white/90">Bold</button>
  <button type="button" @click="fixCapitals" class="rounded-lg border border-gray-300 px-3 py-1 text-sm dark:border-gray-700 dark:text-white/90">Capital letters</button>
  <button type="button" @click="fixGrammarClick" :disabled="grammarBusy" class="rounded-lg border border-gray-300 px-3 py-1 text-sm disabled:opacity-60 dark:border-gray-700 dark:text-white/90">{{ grammarBusy ? "Checking..." : "Fix grammar" }}</button>
  <button type="button" @click="undoChange" class="rounded-lg border border-gray-300 px-3 py-1 text-sm dark:border-gray-700 dark:text-white/90">Undo</button>
</div>
              <textarea
                v-model="form.message"
                ref="msgBox"
                required
                rows="6"
                placeholder="Write your message..."
                class="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-800 focus:border-brand-300 focus:outline-none dark:border-gray-700 dark:text-white/90"
              ></textarea>
              <p v-if="warning" class="mt-2 text-sm text-error-500">{{ warning }}</p>
            </div>
            

            <p v-if="sendStatus" :class="sendOk ? 'text-success-600' : 'text-error-500'" class="text-sm">
              {{ sendStatus }}
            </p>

            <div class="flex justify-center">
              <button
                type="submit"
                :disabled="sending"
                class="rounded-lg bg-brand-500 px-8 py-2.5 text-sm font-medium text-white hover:bg-brand-600 disabled:opacity-60"
              >
                {{ sending ? "Sending..." : "Submit" }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import PageBreadcrumb from "@/components/common/PageBreadcrumb.vue";
import AdminLayout from "@/components/layout/AdminLayout.vue";
import { contactWarning, tidy, fixGrammar } from "@/utils/messageGuard";

const currentPageTitle = ref("Expertise");

const API_ORIGIN = "http://127.0.0.1:5000"; // Flask server
const EXPERTISE_URL = `${API_ORIGIN}/api/experts`;
const SEND_URL = `${API_ORIGIN}/api/connect/send`;

const expertiseList = ref([]);
const loading = ref(false);
const error = ref("");

const searchQuery = ref("");

const filteredExperts = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return expertiseList.value;
  return expertiseList.value.filter((exp) =>
    [exp.domain, exp.name, exp.role, exp.city].some((v) =>
      (v ?? "").toString().toLowerCase().includes(q)
    )
  );
});

const loadExpertise = async () => {
  loading.value = true;
  error.value = "";
  try {
    const res = await fetch(EXPERTISE_URL, { credentials: "include" });
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) {
      throw new Error(`Server returned ${res.status} (not JSON) for ${EXPERTISE_URL}`);
    }
    const data = await res.json();
    if (!res.ok || !data.success) throw new Error(data.error || "Request failed");
    expertiseList.value = (data.data || []).map((e) => ({
      id: e.ID,
      name: e.Name,
      role: e.Role,
      domain: e.Domain,
      city: e.City,
      about: e.About,
      photo_url: e.Photo ? `/static/uploads/experts/${e.Photo}` : null,
    }));
  } catch (e) {
    error.value = e.message === "Failed to fetch" ? "Cannot reach the server. Is Flask running on port 5000?" : (e.message || "Could not load experts.");
  } finally {
    loading.value = false;
  }
};

onMounted(loadExpertise);

const selected = ref(null);

const openExpert = (exp) => {
  selected.value = exp;
  form.value = { message: "" };
  sendStatus.value = "";
};
const closeExpert = () => (selected.value = null);

const form = ref({ message: "" });
const sending = ref(false);
const sendStatus = ref("");
const sendOk = ref(false);
const msgBox = ref(null);
const previousText = ref("");
const grammarBusy = ref(false);
const warning = computed(() => contactWarning(form.value.message));

const setText = (value) => {
  previousText.value = form.value.message;
  form.value.message = value;
};

const makeBold = () => {
  const el = msgBox.value;
  if (!el) return;
  const s = el.selectionStart;
  const e = el.selectionEnd;
  if (s === e) {
    sendOk.value = false;
    sendStatus.value = "Select some text first, then click Bold.";
    return;
  }
  const v = form.value.message;
  setText(v.slice(0, s) + "**" + v.slice(s, e) + "**" + v.slice(e));
};

const fixCapitals = () => setText(tidy(form.value.message));

const fixGrammarClick = async () => {
  if (!form.value.message.trim()) return;
  grammarBusy.value = true;
  try {
    setText(await fixGrammar(form.value.message));
  } catch (e) {
    sendOk.value = false;
    sendStatus.value = "Grammar check is unavailable right now. Please try again.";
  } finally {
    grammarBusy.value = false;
  }
};

const undoChange = () => {
  if (previousText.value !== "") form.value.message = previousText.value;
};

const sendMessage = async () => {
    if (warning.value) {
    sendOk.value = false;
    sendStatus.value = warning.value;
    return;
  }
  sending.value = true;
  sendStatus.value = "";
  try {
    const res = await fetch(SEND_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({
        expert_id: selected.value.id,
        from_email: "",
        subject: `Message for ${selected.value.name}`,
        message: form.value.message,
      }),
    });
    const out = await res.json();
    if (!res.ok || !out.success) throw new Error(out.error || "Request failed");
    sendOk.value = true;
    sendStatus.value = "Message sent.";
    form.value = { message: "" };
  } catch (e) {
    sendOk.value = false;
    sendStatus.value = e.message || "Message could not be sent. Please try again.";
  } finally {
    sending.value = false;
  }
};
</script>