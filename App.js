import React, { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, TextInput,
  TouchableOpacity, View, ActivityIndicator, Alert
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { TRACKS, LESSONS } from "./src/lessons/lessons";
import { CAREER_TRACKS, CAREER_LESSONS } from "./src/lessons/careerPaths";
import { ADVANCED_CAREER_LESSONS } from "./src/lessons/advancedCareerLessons";
import SkillTree from "./src/components/SkillTree";
import { EXTRA_LESSONS } from "./src/lessons/extraLessons";
import LearningPath from "./src/components/LearningPath";
import QuizLesson from "./src/components/QuizLesson";
import AudienceGate from "./src/components/AudienceGate";
import LessonComplete from "./src/components/LessonComplete";
import DailyLimitScreen from "./src/components/DailyLimitScreen";
import ProScreen from "./src/components/ProScreen";
import StreakCalendar from "./src/components/StreakCalendar";
import { checkCodeLesson } from "./src/engine/checker";
import { localDateKey, recordLearningDay } from "./src/engine/streaks";
import { FREE_DAILY_LESSON_LIMIT, canCompleteFreeLesson, getDailyLessonUsage, utcDateKey } from "./src/engine/dailyLessonCap";
import { QUIZ_BANKS } from "./src/lessons/quizBanks";
import { canModerate } from "./src/engine/moderation";
import { isSupabaseConfigured, supabase } from "./src/services/supabase";
import { registerWithEmail, signInWithEmail, signInWithGoogle, signOut } from "./src/services/auth";
import { createForumPost, loadForumPosts, reportForumPost, loadModerationQueue, loadForumReports, reviewForumPost } from "./src/services/community";
import { loadCloudProgress, saveCloudProgress, loadDailyLessonUsage, recordDailyLessonCompletion } from "./src/services/progressSync";
import AdBanner from "./src/components/AdBanner";
import { ADS_ENABLED, canRequestAdsForAgeGroup, showLessonInterstitialAfterCompletion } from "./src/services/ads";
import { configureSubscriptions, addSubscriptionListener, getProMonthlyPrice, purchaseProMonthly, restoreProPurchases } from "./src/services/subscriptions";
import { canUseProCheckout } from "./src/engine/subscriptionPolicy";
import { createProjectId, normalizeTechStack, validateProject, visibleProjectsForUser } from "./src/engine/projects";
import { loadUserProjects, saveUserProjects, deleteUserProject } from "./src/services/projects";


// Merge advanced career lessons before each existing capstone, preserving the capstone as the final milestone.
for (const [trackId, additions] of Object.entries(ADVANCED_CAREER_LESSONS)) {
  const existing = CAREER_LESSONS[trackId] || [];
  const existingIds = new Set(existing.map((item) => item.id));
  const unique = additions.filter((item) => !existingIds.has(item.id));
  if (unique.length) {
    const capstone = existing.at(-1)?.project ? existing.at(-1) : null;
    const core = capstone ? existing.slice(0, -1) : existing;
    CAREER_LESSONS[trackId] = [...core, ...unique, ...(capstone ? [capstone] : [])];
  }
}

// Merge the expanded language lessons once, while remaining safe during Fast Refresh.
for (const [trackId, additions] of Object.entries(EXTRA_LESSONS)) {
  const existing = LESSONS[trackId] || [];
  const existingIds = new Set(existing.map((item) => item.id));
  LESSONS[trackId] = [...existing, ...additions.filter((item) => !existingIds.has(item.id))];
}

// Upgrade the first lessons in each path to a guided three-question knowledge check.
for (const list of [...Object.values(LESSONS), ...Object.values(CAREER_LESSONS)]) {
  for (const item of list) {
    if (QUIZ_BANKS[item.id]) item.quiz = { ...item.quiz, questions: QUIZ_BANKS[item.id] };
  }
}

const GREEN = "#A7FF35";
const MUTED = "#91A18D";
const STORAGE_KEY = "fish-it-v2-state";
const EMPTY_STREAK = { lastActiveDate: null, currentStreak: 0, longestStreak: 0, activityDates: [] };

function Button({ title, onPress, secondary = false, disabled = false }) {
  return (
    <TouchableOpacity disabled={disabled} onPress={onPress} style={[styles.button, secondary && styles.buttonSecondary, disabled && styles.disabled]}>
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{title}</Text>
    </TouchableOpacity>
  );
}

function Field({ label, value, onChangeText, placeholder, secureTextEntry, autoCapitalize = "none", keyboardType = "default" }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#64715F"
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        keyboardType={keyboardType}
        style={styles.field}
      />
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState("home");
  const [selectedTrack, setSelectedTrack] = useState(null);
  const [lessonIndex, setLessonIndex] = useState(0);
  const [code, setCode] = useState("");
  const [completionXp, setCompletionXp] = useState(10);
  const [masterySummary, setMasterySummary] = useState(null);
  const [subscriptionState, setSubscriptionState] = useState({ configured: false, isPro: false, loading: true, priceString: null, error: "" });
  const [codeResult, setCodeResult] = useState(null);
  const [state, setState] = useState({
    completed: {}, streak: EMPTY_STREAK, xp: 0, guest: true, username: "Guest learner", projects: [], ageGroup: null, dailyUsage: null
  });
  const [loaded, setLoaded] = useState(false);
  const [authSession, setAuthSession] = useState(null);
  const [cloudUserId, setCloudUserId] = useState(null);
  const [authMode, setAuthMode] = useState("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [posts, setPosts] = useState([]);
  const [moderationPosts, setModerationPosts] = useState([]);
  const [forumReports, setForumReports] = useState([]);
  const [forumTrack, setForumTrack] = useState("all");
  const [postTitle, setPostTitle] = useState("");
  const [postBody, setPostBody] = useState("");
  const [postCategory, setPostCategory] = useState("general");
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectCategory, setProjectCategory] = useState("Website");
  const [projectTech, setProjectTech] = useState("");
  const [projectStatus, setProjectStatus] = useState("idea");
  const [projectContent, setProjectContent] = useState("");

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY).then((saved) => {
      if (active && saved) {
        try { setState((current) => ({ ...current, ...JSON.parse(saved) })); } catch {}
      }
    }).catch(() => {}).finally(() => { if (active) setLoaded(true); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, loaded]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (active) setAuthSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setAuthSession(session);
      if (session?.user) {
        const displayName = session.user.user_metadata?.username || session.user.email?.split("@")[0] || "Learner";
        setState((current) => ({ ...current, guest: false, username: displayName }));
      }
    });
    return () => { active = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!loaded) return;
    if (!canUseProCheckout(state.ageGroup)) {
      setSubscriptionState({
        configured: false,
        isPro: false,
        loading: false,
        priceString: null,
        error: "Pro purchases are only available through an adult profile. Ask a parent or guardian to manage purchases."
      });
      return;
    }

    let active = true;
    const removeListener = addSubscriptionListener((customerInfo) => {
      if (active) setSubscriptionState((current) => ({ ...current, isPro: Boolean(customerInfo?.entitlements?.active?.fishit_pro) }));
    });
    configureSubscriptions(authSession?.user?.id || null, state.ageGroup).then((result) => {
      if (active) setSubscriptionState((current) => ({ ...current, ...result, loading: false, error: result.adultProfileRequired ? "An adult profile is required for store purchases." : "" }));
    }).catch((error) => {
      if (active) setSubscriptionState((current) => ({ ...current, loading: false, error: error.message }));
    });
    return () => { active = false; removeListener(); };
  }, [authSession?.user?.id, state.ageGroup, loaded]);

  useEffect(() => {
    const userId = authSession?.user?.id;
    if (!loaded || !userId) { setCloudUserId(null); return; }
    let active = true;
    setCloudUserId(null);
    loadCloudProgress(userId).then((cloud) => {
      if (!active || !cloud) return;
      setState((current) => ({
        ...current,
        completed: { ...(current.completed || {}), ...(cloud.completed || {}) },
        xp: Math.max(current.xp || 0, cloud.xp || 0),
        streak: (cloud.streak?.lastActiveDate || "") > (current.streak?.lastActiveDate || "") ? cloud.streak : (current.streak || cloud.streak)
      }));
    }).catch((error) => {
      if (active) setNotice("Cloud progress could not be loaded: " + error.message);
    }).finally(() => { if (active) setCloudUserId(userId); });
    loadDailyLessonUsage(userId).then((usage) => {
      if (!active || !usage) return;
      setState((current) => ({
        ...current,
        dailyUsage: { date: usage.date, completedCount: usage.completedCount, completedLessonIds: usage.completedLessonIds || [] }
      }));
    }).catch((error) => {
      if (active) setNotice("Daily lesson tracking needs the Supabase daily lesson migration: " + error.message);
    });
    return () => { active = false; };
  }, [authSession?.user?.id, loaded]);

  useEffect(() => {
    const userId = authSession?.user?.id;
    if (!loaded || !userId) return;
    let active = true;
    loadUserProjects(userId).then(async (remoteProjects) => {
      if (!active) return;
      const remoteWithOwner = remoteProjects.map((project) => ({ ...project, ownerId: userId }));
      const remoteIds = new Set(remoteWithOwner.map((project) => project.id));
      const availableLocal = (state.projects || []).filter((project) => !project.ownerId || project.ownerId === userId);
      const localOnly = availableLocal.filter((project) => !remoteIds.has(project.id));
      const merged = [...remoteWithOwner, ...localOnly.map((project) => ({ ...project, ownerId: userId }))];
      setState((current) => {
        const latest = current.projects || [];
        const ids = new Set(merged.map((project) => project.id));
        const otherAccounts = latest.filter((project) => project.ownerId && project.ownerId !== userId);
        const latestLocal = latest.filter((project) => !project.ownerId && !ids.has(project.id));
        return { ...current, projects: [...merged, ...latestLocal, ...otherAccounts] };
      });
      if (localOnly.length) await saveUserProjects(userId, localOnly);
    }).catch((error) => {
      if (active) setNotice("Projects could not be synced: " + error.message);
    });
    return () => { active = false; };
  }, [authSession?.user?.id, loaded]);

  useEffect(() => {
    if (!cloudUserId || cloudUserId !== authSession?.user?.id) return;
    saveCloudProgress(cloudUserId, state).catch((error) => setNotice("Cloud progress could not be saved: " + error.message));
  }, [state, cloudUserId, authSession?.user?.id]);

  const lessons = selectedTrack ? (CAREER_LESSONS[selectedTrack.id] || LESSONS[selectedTrack.id] || []) : [];
  const lesson = lessons[lessonIndex];
  const completedCount = Object.keys(state.completed || {}).filter((key) => state.completed[key]).length;
  const allLessonLists = [...Object.values(LESSONS), ...Object.values(CAREER_LESSONS)];
  const totalLessons = allLessonLists.reduce((sum, list) => sum + list.length, 0);
  const progress = Math.round((completedCount / Math.max(totalLessons, 1)) * 100);
  const isSignedIn = Boolean(authSession?.user);
  const todayUtc = utcDateKey();
  const localDailyUsage = getDailyLessonUsage(state.dailyUsage, todayUtc);
  const signedInUsageIsCurrent = state.dailyUsage?.date === todayUtc;
  const dailyUsageCount = isSignedIn
    ? (signedInUsageIsCurrent ? Math.max(0, Number(state.dailyUsage?.completedCount || 0)) : 0)
    : localDailyUsage.completedCount;
  const isPro = subscriptionState.isPro === true;
  const dailyLessonsRemaining = isPro ? null : Math.max(0, FREE_DAILY_LESSON_LIMIT - dailyUsageCount);
  const isModerator = canModerate(authSession?.user);
  const visibleProjects = visibleProjectsForUser(state.projects || [], authSession?.user?.id || null);

  const openTrack = (track) => {
    setSelectedTrack(track);
    setScreen("path");
  };

  const openPro = async () => {
    setScreen("pro");
    if (!canUseProCheckout(state.ageGroup) || !subscriptionState.configured) return;
    try {
      const priceString = await getProMonthlyPrice();
      setSubscriptionState((current) => ({ ...current, priceString, error: "" }));
    } catch (error) {
      setSubscriptionState((current) => ({ ...current, error: error.message }));
    }
  };

  const buyPro = async () => {
    if (!canUseProCheckout(state.ageGroup)) {
      setSubscriptionState((current) => ({ ...current, error: "Ask a parent or guardian to manage purchases using their own adult store account." }));
      return;
    }
    setBusy(true);
    setSubscriptionState((current) => ({ ...current, error: "" }));
    try {
      const purchase = await purchaseProMonthly();
      setSubscriptionState((current) => ({ ...current, isPro: purchase.isPro, priceString: purchase.priceString || current.priceString, error: "" }));
      if (purchase.isPro) setScreen("home");
    } catch (error) {
      setSubscriptionState((current) => ({ ...current, error: error.message }));
    } finally {
      setBusy(false);
    }
  };

  const restorePro = async () => {
    if (!canUseProCheckout(state.ageGroup)) {
      setSubscriptionState((current) => ({ ...current, error: "Ask a parent or guardian to manage purchases using their own adult store account." }));
      return;
    }
    setBusy(true);
    setSubscriptionState((current) => ({ ...current, error: "" }));
    try {
      const restored = await restoreProPurchases();
      setSubscriptionState((current) => ({ ...current, isPro: restored.isPro, error: restored.isPro ? "" : "No active Fish_It Pro subscription was found for this store account." }));
    } catch (error) {
      setSubscriptionState((current) => ({ ...current, error: error.message }));
    } finally {
      setBusy(false);
    }
  };

  const continueAfterLesson = async () => {
    if (completionXp > 0) {
      try { await showLessonInterstitialAfterCompletion({ ageGroup: state.ageGroup, isPro }); } catch {}
    }
    setScreen("path");
  };

  const openLesson = async (index) => {
    const trackLessons = CAREER_LESSONS[selectedTrack.id] || LESSONS[selectedTrack.id] || [];
    const nextLesson = trackLessons[index];
    const previous = trackLessons[index - 1];
    if (!nextLesson || (previous && !state.completed?.[previous.id])) return;

    if (subscriptionState.loading) {
      Alert.alert("Checking your plan", "Fish_It is checking whether Pro is active. Try opening this lesson again in a moment.");
      return;
    }

    // Replays are always free. Pro learners bypass the free-plan completion allowance.
    if (!state.completed?.[nextLesson.id] && !isPro) {
      if (authSession?.user?.id) {
        setBusy(true);
        try {
          const usage = await loadDailyLessonUsage(authSession.user.id);
          setState((current) => ({
            ...current,
            dailyUsage: { date: usage.date, completedCount: usage.completedCount, completedLessonIds: usage.completedLessonIds || [] }
          }));
          if (usage.completedCount >= FREE_DAILY_LESSON_LIMIT && !(usage.completedLessonIds || []).includes(nextLesson.id)) {
            setScreen("dailyLimit");
            return;
          }
        } catch (error) {
          Alert.alert("Daily lesson allowance unavailable", "Fish_It could not verify your free lesson allowance. Please try again after the server setup is complete. " + error.message);
          return;
        } finally {
          setBusy(false);
        }
      } else {
        const usage = getDailyLessonUsage(state.dailyUsage, localDateKey());
        setState((current) => ({ ...current, dailyUsage: usage }));
        if (usage.completedCount >= FREE_DAILY_LESSON_LIMIT) {
          setScreen("dailyLimit");
          return;
        }
      }
    }

    setLessonIndex(index);
    setCode(nextLesson.starterCode || "");
    setCodeResult(null);
    setScreen("lesson");
  };

  const completeLesson = () => {
    if (!lesson) return;
    setState((current) => {
      const alreadyCompleted = Boolean(current.completed?.[lesson.id]);
      return {
        ...current,
        completed: { ...current.completed, [lesson.id]: true },
        xp: (current.xp || 0) + (alreadyCompleted ? 0 : 10),
        streak: recordLearningDay(current.streak || EMPTY_STREAK)
      };
    });
  };

  const finishQuizLesson = async (summary) => {
    if (!lesson || !summary) return;
    setMasterySummary(summary);

    const alreadyCompleted = Boolean(state.completed?.[lesson.id]);

    // A failed first completion is practice, not a completed lesson, and uses no daily slot.
    if (!summary.passed && !alreadyCompleted) {
      setCompletionXp(0);
      setScreen("lessonComplete");
      return true;
    }

    if (!alreadyCompleted && !isPro) {
      try {
        if (authSession?.user?.id) {
          const usage = await recordDailyLessonCompletion(authSession.user.id, lesson.id);
          setState((current) => ({
            ...current,
            dailyUsage: { date: usage.date, completedCount: usage.completedCount, completedLessonIds: usage.completedLessonIds || [] }
          }));
          if (!usage.allowed) {
            setScreen("dailyLimit");
            return false;
          }
        } else {
          const decision = canCompleteFreeLesson(state.dailyUsage, lesson.id, utcDateKey());
          setState((current) => ({ ...current, dailyUsage: decision.usage }));
          if (!decision.allowed) {
            setScreen("dailyLimit");
            return false;
          }
        }
      } catch (error) {
        Alert.alert("Could not save lesson", "Fish_It could not verify the daily free lesson allowance. Your lesson has not been unlocked. Please try again. " + error.message);
        return false;
      }
    }

    setCompletionXp(alreadyCompleted ? 0 : 10);
    completeLesson();
    setScreen("lessonComplete");
    return true;
  };

  const runCode = async () => {
    const result = await checkCodeLesson({ code, expectedOutput: lesson.expectedOutput, runner: null });
    setCodeResult(result);
  };

  const doAuth = async () => {
    setBusy(true); setNotice("");
    try {
      if (authMode === "signup") {
        const result = await registerWithEmail({ username, email, password });
        setNotice(result.session ? "Account created! You're signed in." : "Check your email to confirm your account, then sign in.");
        if (result.session) setScreen("home");
      } else {
        await signInWithEmail({ email, password });
        setNotice("Welcome back!");
        setScreen("home");
      }
    } catch (error) { setNotice(error.message || "Account request failed."); }
    finally { setBusy(false); }
  };

  const doGoogle = async () => {
    setBusy(true); setNotice("");
    try { await signInWithGoogle(); setScreen("home"); }
    catch (error) { setNotice(error.message || "Google sign-in failed."); }
    finally { setBusy(false); }
  };

  const doSignOut = async () => {
    try {
      await signOut();
      setState((current) => ({ ...current, guest: true, username: "Guest learner" }));
      setScreen("home");
    } catch (error) { setNotice(error.message); }
  };

  const refreshForum = async () => {
    setBusy(true); setNotice("");
    try { setPosts(await loadForumPosts(forumTrack)); }
    catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  };

  const refreshModeration = async () => {
    setBusy(true); setNotice("");
    try {
      const [queue, reports] = await Promise.all([loadModerationQueue(), loadForumReports()]);
      setModerationPosts(queue);
      setForumReports(reports);
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  };

  const reviewPost = async (post, status) => {
    const performReview = async () => {
      setBusy(true); setNotice("");
      try {
        await reviewForumPost(post.id, status);
        await refreshModeration();
        await refreshForum();
        setNotice("Post " + status + ".");
      } catch (error) { setNotice(error.message); }
      finally { setBusy(false); }
    };
    if (status === "approved") return performReview();
    Alert.alert("Confirm moderation", "Mark this post as " + status + "?", [
      { text: "Cancel", style: "cancel" },
      { text: status.toUpperCase(), style: "destructive", onPress: performReview }
    ]);
  };

  const startNewProject = () => {
    setEditingProjectId(null);
    setProjectTitle("");
    setProjectDescription("");
    setProjectCategory("Website");
    setProjectTech("");
    setProjectStatus("idea");
    setProjectContent("");
    setNotice("");
    setScreen("projectEditor");
  };

  const startProjectFromLesson = () => {
    if (!lesson?.project) return;
    setEditingProjectId(null);
    setProjectTitle(lesson.title.replace(/^Capstone:\s*/, ""));
    setProjectDescription(lesson.project);
    setProjectCategory(selectedTrack?.id === "frontend" ? "Website" : selectedTrack?.id === "backend" ? "API / Backend" : selectedTrack?.id === "mobile-apps" ? "Mobile app" : selectedTrack?.id === "full-stack" ? "Full-stack app" : "Personal");
    setProjectTech(selectedTrack?.id === "frontend" ? "HTML, CSS, JavaScript, React" : selectedTrack?.id === "backend" ? "Node.js, API, SQL" : selectedTrack?.id === "mobile-apps" ? "React Native, Expo" : "JavaScript, React, SQL");
    setProjectStatus("in_progress");
    setProjectContent("PROJECT BRIEF\n" + lesson.project + "\n\nPLAN\n1. Break the work into small milestones.\n2. Build the smallest working version.\n3. Test it and fix issues.\n4. Write a README and save your work in Git.\n\nYOUR NOTES / CODE\n");
    setNotice("");
    setScreen("projectEditor");
  };

  const editProject = (project) => {
    setEditingProjectId(project.id);
    setProjectTitle(project.title || "");
    setProjectDescription(project.description || "");
    setProjectCategory(project.category || "Personal");
    setProjectTech((project.techStack || []).join(", "));
    setProjectStatus(project.status || "in_progress");
    setProjectContent(project.content || "");
    setNotice("");
    setScreen("projectEditor");
  };

  const saveProject = async () => {
    const project = {
      id: editingProjectId || createProjectId(),
      ownerId: isSignedIn ? authSession.user.id : null,
      title: projectTitle.trim(),
      description: projectDescription.trim(),
      category: projectCategory,
      techStack: normalizeTechStack(projectTech),
      status: projectStatus,
      content: projectContent,
      createdAt: (state.projects || []).find((item) => item.id === editingProjectId)?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    const validation = validateProject(project);
    if (!validation.ok) { setNotice(validation.message); return; }
    setBusy(true); setNotice("");
    setState((current) => ({
      ...current,
      projects: [project, ...(current.projects || []).filter((item) => item.id !== project.id)]
    }));
    setScreen("projects");
    setNotice(isSignedIn ? "Project saved on this device. Syncing to your account…" : "Project saved on this device.");
    try {
      if (isSignedIn) {
        await saveUserProjects(authSession.user.id, [project]);
        setNotice("Project saved and synced to your account.");
      }
    } catch (error) {
      setNotice("Project is saved on this device, but cloud sync failed: " + error.message);
    } finally { setBusy(false); }
  };

  const removeProject = (project) => {
    Alert.alert("Delete project", "Delete " + project.title + "? This cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        setBusy(true);
        try {
          if (isSignedIn) await deleteUserProject(authSession.user.id, project.id);
          setState((current) => ({ ...current, projects: (current.projects || []).filter((item) => item.id !== project.id) }));
          setNotice("Project deleted.");
        } catch (error) { setNotice("Project could not be deleted: " + error.message); }
        finally { setBusy(false); }
      }}
    ]);
  };

  const publishPost = async () => {
    setBusy(true); setNotice("");
    try {
      const assessment = await createForumPost({ title: postTitle, body: postBody, track: postCategory });
      setPostTitle(""); setPostBody("");
      await refreshForum();
      setNotice(assessment.message);
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  };

  const askReport = (post) => {
    const sendReport = async (reason) => {
      try {
        await reportForumPost(post.id, reason);
        setNotice("Report submitted. A moderator can review this post.");
      } catch (error) { setNotice(error.message); }
    };
    Alert.alert("Report this post", "Choose the reason that best describes the problem.", [
      { text: "Spam or scam", onPress: () => sendReport("Spam or scam") },
      { text: "Harassment or bullying", onPress: () => sendReport("Harassment or bullying") },
      { text: "Personal information", onPress: () => sendReport("Personal information") },
      { text: "Unsafe or harmful content", onPress: () => sendReport("Unsafe or harmful content") },
      { text: "Other", onPress: () => sendReport("Other community-guidelines concern") },
      { text: "Cancel", style: "cancel" }
    ]);
  };

  const showNotice = notice ? <Text style={styles.notice}>{notice}</Text> : null;

  if (!loaded) {
    return <SafeAreaView style={styles.safe}><View style={styles.loading}><ActivityIndicator color={GREEN} /><Text style={styles.muted}>Loading your learning journey…</Text></View></SafeAreaView>;
  }

  if (screen === "audienceGate" || !["under13", "teen", "adult", "unspecified"].includes(state.ageGroup)) {
    return <AudienceGate onSelect={(ageGroup) => { setState((current) => ({ ...current, ageGroup })); setScreen("home"); }} />;
  }

  if (screen === "skillTree") {
    return <SkillTree tracks={CAREER_TRACKS} lessonsByTrack={CAREER_LESSONS} completed={state.completed} xp={state.xp || 0} onOpenTrack={openTrack} onBack={() => setScreen("home")} />;
  }

  if (screen === "path" && selectedTrack) {
    return <LearningPath
      track={selectedTrack}
      lessons={CAREER_LESSONS[selectedTrack.id] || LESSONS[selectedTrack.id] || []}
      completed={state.completed}
      xp={state.xp || 0}
      onOpen={openLesson}
      onBack={() => setScreen("home")}
      ageGroup={state.ageGroup}
      dailyLessonsRemaining={dailyLessonsRemaining}
      proActive={isPro}
    />;
  }

  if (screen === "dailyLimit") {
    return <DailyLimitScreen
      completedCount={dailyUsageCount}
      limit={FREE_DAILY_LESSON_LIMIT}
      isPro={isPro}
      onBackToCourse={() => setScreen("path")}
      onHome={() => setScreen("home")}
      onUpgrade={openPro}
    />;
  }

  if (screen === "pro") {
    return <ProScreen
      onBack={() => setScreen("home")}
      isConfigured={subscriptionState.configured}
      isPro={isPro}
      priceString={subscriptionState.priceString}
      loading={subscriptionState.loading || busy}
      error={subscriptionState.error}
      ageGroup={state.ageGroup}
      onPurchase={buyPro}
      onRestore={restorePro}
    />;
  }

  if (screen === "lessonComplete" && selectedTrack && lesson) {
    return (
      <LessonComplete
        trackName={selectedTrack.name}
        lessonTitle={lesson.title}
        xp={completionXp}
        masterySummary={masterySummary}
        alreadyCompleted={Boolean(state.completed?.[lesson.id])}
        onRetry={() => setScreen("lesson")}
        onContinue={continueAfterLesson}
      />
    );
  }

  if (screen === "lesson" && selectedTrack && lesson) {
    return (
      <QuizLesson
        track={selectedTrack}
        lesson={lesson}
        lessonIndex={lessonIndex}
        totalLessons={lessons.length}
        xp={state.xp || 0}
        onComplete={finishQuizLesson}
        code={code}
        onChangeCode={(value) => { setCode(value); setCodeResult(null); }}
        codeResult={codeResult}
        onRunCode={runCode}
        onCreateProject={startProjectFromLesson}
        alreadyCompleted={Boolean(state.completed?.[lesson.id])}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" />
      <View style={styles.topBar}>
        <View><Text style={styles.brandSmall}>FISH<Text style={styles.green}>_IT</Text></Text><Text style={styles.tagline}>LEARN TO CODE. ONE STEP AT A TIME.</Text></View>
        <TouchableOpacity onPress={() => { setNotice(""); setScreen("account"); }} style={styles.avatar}><Text style={styles.avatarText}>{(state.username || "G").slice(0,1).toUpperCase()}</Text></TouchableOpacity>
      </View>

      {screen === "home" && (
        <ScrollView contentContainerStyle={styles.homeContent}>
          <View style={styles.hero}>
            <View style={styles.heroTop}><Text style={styles.eyebrow}>YOUR LEARNING PATH</Text><Text style={styles.streak}>🔥 {state.streak?.currentStreak || 0} DAY STREAK</Text></View>
            <Text style={styles.heroTitle}>Let's get coding, <Text style={styles.green}>{(state.username || "builder").split(" ")[0]}.</Text></Text>
            <Text style={styles.heroCopy}>Small steps today. Big skills tomorrow.</Text>
            <View style={styles.statsRow}>
              <Stat value={String(state.xp || 0)} label="TOTAL XP" />
              <Stat value={String(completedCount)} label="LESSONS" />
              <Stat value={String(state.streak?.longestStreak || 0)} label="BEST STREAK" />
            </View>
            <Text style={{ color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 0.8, marginTop: 11 }}>
              {isPro ? "PRO ACTIVE · UNLIMITED LESSONS · NO ADS" : dailyLessonsRemaining + " OF 5 FREE LESSONS LEFT TODAY"}
            </Text>
            <StreakCalendar activityDates={state.streak?.activityDates || []} />
            <View style={styles.progressHeader}><Text style={styles.progressLabel}>OVERALL PROGRESS</Text><Text style={styles.progressValue}>{progress}%</Text></View>
            <View style={styles.progressTrack}><View style={[styles.progressFill, { width: progress + "%" }]} /></View>
          </View>

          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>{isPro ? "FISH_IT PRO ACTIVE" : "UNLOCK MORE WITH FISH_IT PRO"}</Text>
            <Text style={styles.body}>{isPro ? "Unlimited lessons and an ad-free learning space are active." : "Go beyond five new lessons a day with unlimited learning, no ads, and extra practice for a target price of $0.99 per month."}</Text>
            <Button title={isPro ? "VIEW PRO PLAN" : "EXPLORE FISH_IT PRO  →"} onPress={openPro} secondary />
          </View>
          <View style={styles.sectionHeader}><Text style={styles.sectionHeading}>YOUR COURSES</Text><Text style={styles.trackCount}>8 TECH TRACKS</Text></View>
          {TRACKS.map((track, index) => {
            const trackLessons = LESSONS[track.id] || [];
            const done = trackLessons.filter((item) => state.completed?.[item.id]).length;
            return (
              <TouchableOpacity key={track.id} style={styles.pathCard} onPress={() => openTrack(track)}>
                <View style={[styles.pathIcon, { borderColor: track.color + "88" }]}><Text style={[styles.pathIconText, { color: track.color }]}>{track.symbol}</Text></View>
                <View style={styles.pathInfo}>
                  <View style={styles.pathTitleRow}><Text style={styles.pathTitle}>{track.name}</Text><Text style={styles.pathProgress}>{done}/{trackLessons.length}</Text></View>
                  <Text style={styles.pathDescription}>{track.description}</Text>
                  <View style={styles.pathBar}><View style={[styles.pathBarFill, { width: (trackLessons.length ? done / trackLessons.length * 100 : 0) + "%", backgroundColor: track.color }]} /></View>
                  <Text style={styles.pathSub}>{done ? "LESSON COMPLETED" : index === 0 ? "START HERE" : "BEGINNER PATH"}</Text>
                </View>
                <Text style={styles.pathArrow}>›</Text>
              </TouchableOpacity>
            );
          })}

          
          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>YOUR DEVELOPER SKILL TREE</Text>
            <Text style={styles.body}>Follow connected milestones from beginner foundations through advanced engineering. Unlock each next skill by completing its prerequisite.</Text>
            <Button title="OPEN SKILL TREE  →" onPress={() => setScreen("skillTree")} />
          </View>
          <View style={styles.sectionHeader}><Text style={styles.sectionHeading}>BECOME A DEVELOPER</Text><Text style={styles.trackCount}>5 CAREER PATHS</Text></View>
          <Text style={styles.body}>Choose a destination. Each path starts from zero and builds toward real portfolio projects.</Text>
          {CAREER_TRACKS.map((track) => {
            const trackLessons = CAREER_LESSONS[track.id] || [];
            const done = trackLessons.filter((item) => state.completed?.[item.id]).length;
            return (
              <TouchableOpacity key={track.id} style={styles.pathCard} onPress={() => openTrack(track)}>
                <View style={[styles.pathIcon, { borderColor: track.color + "88" }]}><Text style={[styles.pathIconText, { color: track.color }]}>{track.symbol}</Text></View>
                <View style={styles.pathInfo}>
                  <View style={styles.pathTitleRow}><Text style={styles.pathTitle}>{track.name}</Text><Text style={styles.pathProgress}>{done}/{trackLessons.length}</Text></View>
                  <Text style={styles.pathDescription}>{track.description}</Text>
                  <View style={styles.pathBar}><View style={[styles.pathBarFill, { width: (trackLessons.length ? done / trackLessons.length * 100 : 0) + "%", backgroundColor: track.color }]} /></View>
                  <Text style={styles.pathSub}>{done === trackLessons.length ? "PATH COMPLETED" : done ? "KEEP BUILDING" : "START FROM ZERO"}</Text>
                </View>
                <Text style={styles.pathArrow}>›</Text>
              </TouchableOpacity>
            );
          })}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeading}>YOUR PROJECTS</Text>
            <TouchableOpacity onPress={() => setScreen("projects")}><Text style={styles.linkText}>OPEN MY PROJECTS</Text></TouchableOpacity>
          </View>
          <View style={styles.panel}>
            <Text style={styles.question}>{visibleProjects.length} personal projects saved</Text>
            <Text style={styles.body}>Build websites, apps, APIs, games, and full-stack products as you learn.</Text>
            <Button title="＋  CREATE A PROJECT" onPress={startNewProject} />
          </View>

          {ADS_ENABLED && canRequestAdsForAgeGroup(state.ageGroup, isPro) && (
            <View style={styles.adSlot}>
              <Text style={styles.adLabel}>ADVERTISEMENT</Text>
              <AdBanner ageGroup={state.ageGroup} isPro={isPro} />
              <Text style={styles.adCopy}>Only adult learners may see a non-personalized, G-rated banner. Younger learners do not receive ads.</Text>
            </View>
          )}
          <Text style={styles.footerNote}>FISH_IT • BUILT FOR CURIOUS MINDS</Text>
        </ScrollView>
      )}

      {screen === "projects" && (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.eyebrow}>YOUR PERSONAL WORKSPACE</Text>
          <Text style={styles.pageTitle}>My Projects</Text>
          <Text style={styles.body}>Your own websites, mobile apps, APIs, games, and experiments. Start small, keep improving, and build a portfolio.</Text>
          <View style={styles.panel}>
            <View style={styles.pathTitleRow}>
              <View><Text style={styles.statValue}>{visibleProjects.length}</Text><Text style={styles.statLabel}>SAVED PROJECTS</Text></View>
              <View><Text style={styles.statValue}>{visibleProjects.filter((item) => item.status === "completed").length}</Text><Text style={styles.statLabel}>COMPLETED</Text></View>
              <View><Text style={styles.statValue}>{visibleProjects.filter((item) => item.status === "in_progress").length}</Text><Text style={styles.statLabel}>IN PROGRESS</Text></View>
            </View>
            <Button title="＋  NEW PROJECT" onPress={startNewProject} />
          </View>
          {visibleProjects.length === 0 ? (
            <View style={styles.panel}>
              <Text style={styles.question}>Your workspace is ready.</Text>
              <Text style={styles.body}>Create your first project, or finish a career-path capstone and turn its brief into a project automatically.</Text>
              <Button title="CREATE MY FIRST PROJECT" onPress={startNewProject} />
            </View>
          ) : visibleProjects.map((project) => (
            <View key={project.id} style={styles.panel}>
              <View style={styles.pathTitleRow}>
                <Text style={styles.question}>{project.title}</Text>
                <Text style={styles.pathProgress}>{project.status.replace("_", " ").toUpperCase()}</Text>
              </View>
              <Text style={styles.muted}>{project.category} • Updated {project.updatedAt ? new Date(project.updatedAt).toLocaleDateString() : "just now"}</Text>
              <Text style={styles.body}>{project.description || "No description yet."}</Text>
              {(project.techStack || []).length > 0 && (
                <View style={styles.chipWrap}>
                  {project.techStack.map((tech) => <View key={tech} style={styles.chip}><Text style={styles.chipText}>{tech}</Text></View>)}
                </View>
              )}
              <View style={styles.chipWrap}>
                <Button title="OPEN / EDIT" onPress={() => editProject(project)} />
                <Button title="DELETE" onPress={() => removeProject(project)} secondary />
              </View>
            </View>
          ))}
          <Text style={styles.muted}>{isSignedIn ? "Signed-in projects sync to your account." : "Guest projects are saved on this device. Create an account to sync projects across devices."}</Text>
          {showNotice}
        </ScrollView>
      )}

      {screen === "projectEditor" && (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <TouchableOpacity onPress={() => setScreen("projects")}><Text style={styles.backText}>‹  MY PROJECTS</Text></TouchableOpacity>
          <Text style={styles.eyebrow}>YOUR WORK • YOUR RULES</Text>
          <Text style={styles.pageTitle}>{editingProjectId ? "Edit project" : "Create a project"}</Text>
          <View style={styles.panel}>
            <Field label="PROJECT NAME" value={projectTitle} onChangeText={setProjectTitle} placeholder="My awesome app" autoCapitalize="sentences" />
            <Text style={styles.fieldLabel}>DESCRIPTION / GOAL</Text>
            <TextInput value={projectDescription} onChangeText={setProjectDescription} multiline maxLength={500} placeholder="What are you building, and who is it for?" placeholderTextColor="#64715F" style={[styles.field, styles.messageField]} />
            <Text style={styles.fieldLabel}>PROJECT TYPE</Text>
            <View style={styles.chipWrap}>
              {["Website", "Mobile app", "API / Backend", "Full-stack", "Game", "Tool", "Personal"].map((category) => (
                <TouchableOpacity key={category} onPress={() => setProjectCategory(category)} style={[styles.chip, projectCategory === category && styles.chipActive]}><Text style={styles.chipText}>{category}</Text></TouchableOpacity>
              ))}
            </View>
            <Field label="TECH STACK (COMMA SEPARATED)" value={projectTech} onChangeText={setProjectTech} placeholder="React, TypeScript, Node.js, SQL" autoCapitalize="words" />
            <Text style={styles.fieldLabel}>STATUS</Text>
            <View style={styles.chipWrap}>
              {[["idea", "IDEA"], ["in_progress", "IN PROGRESS"], ["completed", "COMPLETED"]].map(([value, label]) => (
                <TouchableOpacity key={value} onPress={() => setProjectStatus(value)} style={[styles.chip, projectStatus === value && styles.chipActive]}><Text style={styles.chipText}>{label}</Text></TouchableOpacity>
              ))}
            </View>
            <Text style={styles.fieldLabel}>NOTES, PLAN, OR CODE</Text>
            <TextInput value={projectContent} onChangeText={setProjectContent} multiline maxLength={20000} autoCapitalize="none" autoCorrect={false} spellCheck={false} textAlignVertical="top" placeholder="Write your plan, milestones, snippets, and progress here..." placeholderTextColor="#64715F" style={[styles.field, styles.projectEditor]} />
            <Text style={styles.muted}>{projectContent.length}/20,000 characters • Fish_It stores your work; it does not execute code yet.</Text>
            <Button title={busy ? "SAVING…" : "SAVE PROJECT"} onPress={saveProject} disabled={busy} />
            <Button title="CANCEL" onPress={() => setScreen("projects")} secondary disabled={busy} />
            {showNotice}
          </View>
        </ScrollView>
      )}

      {screen === "account" && (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.eyebrow}>YOUR PROFILE</Text>
          <Text style={styles.pageTitle}>Account</Text>
          <View style={styles.panel}>
            <Text style={styles.profileName}>{state.username}</Text>
            <Text style={styles.body}>{isSignedIn ? "Your account is connected. Cloud sync depends on the configured backend." : "You're learning as a guest. Your progress is saved on this phone."}</Text>
            <View style={styles.divider} />
            <Stat value={String(state.xp || 0)} label="XP EARNED" />
            {isSignedIn ? <Button title="SIGN OUT" onPress={doSignOut} secondary /> : <Button title="CREATE ACCOUNT / SIGN IN" onPress={() => { setAuthMode("signin"); setNotice(""); setScreen("auth"); }} />}
            {!isSignedIn && <Text style={styles.muted}>Guest progress stays on this device. Create an account to enable cloud sync.</Text>}
          </View>
          <Button title={isPro ? "MANAGE FISH_IT PRO" : "UPGRADE TO FISH_IT PRO"} onPress={openPro} secondary />
          <Button title="UPDATE AGE SETTINGS" onPress={() => setScreen("audienceGate")} secondary />
          <Button title="HELP CENTER" onPress={() => setScreen("help")} secondary />
          <Button title="COMMUNITY FORUM" onPress={() => { setScreen("forum"); refreshForum(); }} secondary />
        </ScrollView>
      )}

      {screen === "auth" && (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.eyebrow}>FISH_IT ACCOUNT</Text>
          <Text style={styles.pageTitle}>{authMode === "signup" ? "Create your account" : "Welcome back"}</Text>
          <Text style={styles.body}>Keep your coding progress safe and access it when you switch devices.</Text>
          <View style={styles.panel}>
            {authMode === "signup" && <Field label="USERNAME" value={username} onChangeText={setUsername} placeholder="Choose a username" autoCapitalize="none" />}
            <Field label="EMAIL" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
            <Field label="PASSWORD" value={password} onChangeText={setPassword} placeholder="At least 8 characters" secureTextEntry />
            <Button title={busy ? "PLEASE WAIT…" : authMode === "signup" ? "CREATE ACCOUNT" : "SIGN IN"} onPress={doAuth} disabled={busy || !isSupabaseConfigured} />
            <Button title="CONTINUE WITH GOOGLE" onPress={doGoogle} secondary disabled={busy || !isSupabaseConfigured} />
            {showNotice}
            {!isSupabaseConfigured && <Text style={styles.notice}>Account service setup is not complete. Add the Supabase project keys and run supabase/schema.sql before enabling sign-in.</Text>}
            <TouchableOpacity onPress={() => { setAuthMode(authMode === "signup" ? "signin" : "signup"); setNotice(""); }}>
              <Text style={styles.linkText}>{authMode === "signup" ? "Already have an account? Sign in" : "New here? Create an account"}</Text>
            </TouchableOpacity>
          </View>
          <Button title="CONTINUE AS GUEST" onPress={() => { setState((current) => ({ ...current, guest: true, username: "Guest learner" })); setScreen("home"); }} secondary />
          <Text style={styles.muted}>Guest mode saves progress locally. Never share your password with anyone.</Text>
        </ScrollView>
      )}

      {screen === "help" && (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.eyebrow}>WE'VE GOT YOUR BACK</Text>
          <Text style={styles.pageTitle}>Help center</Text>
          <Text style={styles.body}>Quick answers to help you keep learning.</Text>
          {[
            ["How do I save my progress and projects?", "Guest progress and projects stay on this phone. Sign in with an account and configure Supabase to sync them across devices."],
            ["Why doesn't Run execute my code yet?", "The secure code runner is not connected yet. Fish_It will never execute untrusted code directly on your phone or an unrestricted server."],
            ["How do streaks work?", "Complete a lesson challenge on a local calendar day. Practice again the next day to keep your streak going."],
            ["How do I change my username or password?", "Account settings will be expanded with profile management and password recovery when the authentication backend is configured."],
            ["How do I report something in the forum?", "Open a post and choose REPORT POST. Pick the reason. Reports go to the moderator review area."]
          ].map(([q,a]) => <View key={q} style={styles.panel}><Text style={styles.question}>{q}</Text><Text style={styles.body}>{a}</Text></View>)}
          <View style={styles.panel}><Text style={styles.sectionTitle}>NEED MORE HELP?</Text><Text style={styles.body}>A direct support contact will be published before launch. Please do not share passwords or private information in support requests.</Text></View>
        </ScrollView>
      )}

      {screen === "forum" && (
        <ScrollView contentContainerStyle={styles.pageContent}>
          <Text style={styles.eyebrow}>LEARN TOGETHER</Text>
          <Text style={styles.pageTitle}>Community</Text>
          <Text style={styles.body}>Ask questions, share projects, and help other learners.</Text>
          {isModerator && (
            <View style={styles.panel}>
              <Text style={styles.sectionTitle}>MODERATOR CONTROL ROOM</Text>
              <Text style={styles.body}>Safe posts publish immediately. Items caught by filters appear here for review; use reports to find content that needs attention.</Text>
              <Button title={busy ? "LOADING…" : "REFRESH MODERATION QUEUE"} onPress={refreshModeration} secondary disabled={busy} />
              <Text style={styles.fieldLabel}>PENDING POSTS ({moderationPosts.length})</Text>
              {moderationPosts.length === 0 ? <Text style={styles.muted}>No posts are waiting for review.</Text> : moderationPosts.map((item) => (
                <View key={item.id} style={styles.panel}>
                  <Text style={styles.eyebrow}>{item.track?.toUpperCase()} • {item.profiles?.username || "Learner"}</Text>
                  <Text style={styles.question}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                  <View style={styles.chipWrap}>
                    <TouchableOpacity onPress={() => reviewPost(item, "published")}><Text style={styles.linkText}>APPROVE</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => reviewPost(item, "rejected")}><Text style={styles.linkText}>REJECT</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => reviewPost(item, "removed")}><Text style={styles.linkText}>REMOVE</Text></TouchableOpacity>
                  </View>
                </View>
              ))}
              <Text style={styles.fieldLabel}>RECENT REPORTS ({forumReports.length})</Text>
              {forumReports.length === 0 ? <Text style={styles.muted}>No reports have been submitted.</Text> : forumReports.map((report) => (
                <View key={report.id} style={styles.panel}>
                  <Text style={styles.question}>{report.forum_posts?.title || "Post unavailable"}</Text>
                  <Text style={styles.body}>Reason: {report.reason}</Text>
                  <Text style={styles.muted}>Post status: {report.forum_posts?.status || "unknown"}</Text>
                  {report.forum_posts?.status === "published" && (
                    <TouchableOpacity onPress={() => reviewPost(report.forum_posts, "removed")}><Text style={styles.linkText}>REMOVE REPORTED POST</Text></TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}
          <View style={styles.panel}>
            <Text style={styles.sectionTitle}>START A DISCUSSION</Text>
            <Field label="POST TITLE" value={postTitle} onChangeText={setPostTitle} placeholder="What are you working on?" autoCapitalize="sentences" />
            <Text style={styles.fieldLabel}>TRACK</Text>
            <View style={styles.chipWrap}>
              {["general", ...TRACKS.map((t) => t.id), ...CAREER_TRACKS.map((t) => t.id)].map((track) => <TouchableOpacity key={track} onPress={() => setPostCategory(track)} style={[styles.chip, postCategory === track && styles.chipActive]}><Text style={styles.chipText}>{track}</Text></TouchableOpacity>)}
            </View>
            <Text style={styles.fieldLabel}>MESSAGE</Text>
            <TextInput value={postBody} onChangeText={setPostBody} multiline placeholder="Share details. Don't include personal information." placeholderTextColor="#64715F" style={[styles.field, styles.messageField]} />
            <Button title={busy ? "PLEASE WAIT…" : "PUBLISH POST"} onPress={publishPost} disabled={busy || !isSignedIn || postTitle.trim().length < 5 || postBody.trim().length < 10} />
            {!isSignedIn && <Text style={styles.notice}>Sign in to publish or report community posts. You can browse only after the forum backend is configured.</Text>}
            {showNotice}
          </View>
          <View style={styles.sectionHeader}><Text style={styles.sectionHeading}>RECENT DISCUSSIONS</Text><TouchableOpacity onPress={() => { setNotice(""); refreshForum(); }}><Text style={styles.linkText}>REFRESH</Text></TouchableOpacity></View>
          <View style={styles.chipWrap}>
            {["all", "general", ...TRACKS.map((track) => track.id), ...CAREER_TRACKS.map((track) => track.id)].map((filter) => (
              <TouchableOpacity key={filter} onPress={() => { setForumTrack(filter); setTimeout(() => loadForumPosts(filter).then(setPosts).catch((error) => setNotice(error.message)), 0); }} style={[styles.chip, forumTrack === filter && styles.chipActive]}><Text style={styles.chipText}>{filter}</Text></TouchableOpacity>
            ))}
          </View>
          {posts.length === 0 ? <View style={styles.panel}><Text style={styles.body}>No posts loaded yet. Connect the community backend and refresh to see discussions.</Text></View> : posts.map((post) => (
            <View key={post.id} style={styles.panel}>
              <Text style={styles.eyebrow}>{post.track?.toUpperCase()} • {post.profiles?.username || "Learner"} • {post.status === "pending" ? "PENDING REVIEW" : "PUBLISHED"}</Text>
              <Text style={styles.question}>{post.title}</Text>
              <Text style={styles.body}>{post.body}</Text>
              {isSignedIn && <TouchableOpacity onPress={() => askReport(post)}><Text style={styles.linkText}>REPORT POST</Text></TouchableOpacity>}
            </View>
          ))}
          <View style={styles.panel}><Text style={styles.sectionTitle}>COMMUNITY RULES</Text><Text style={styles.body}>Be kind. Keep discussions about learning. Never post passwords, private contact details, or personal information. Report harmful or inappropriate content.</Text></View>
        </ScrollView>
      )}

      <BottomNav screen={screen} setScreen={setScreen} />
    </SafeAreaView>
  );
}

function Stat({ value, label }) {
  return <View style={styles.stat}><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

function BottomNav({ screen, setScreen }) {
  const tabs = [{ id: "home", label: "LEARN", icon: "⌂" }, { id: "projects", label: "PROJECTS", icon: "▣" }, { id: "forum", label: "COMMUNITY", icon: "◎" }, { id: "help", label: "HELP", icon: "?" }, { id: "account", label: "PROFILE", icon: "◉" }];
  return <View style={styles.bottomNav}>{tabs.map((tab) => <TouchableOpacity key={tab.id} onPress={() => setScreen(tab.id)} style={styles.navItem}><Text style={[styles.navIcon, screen === tab.id && styles.green]}>{tab.icon}</Text><Text style={[styles.navLabel, screen === tab.id && styles.navLabelActive]}>{tab.label}</Text></TouchableOpacity>)}</View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#050805" },
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 12 },
  topBar: { minHeight: 60, paddingHorizontal: 20, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: "#1A2518" },
  brandSmall: { color: "#F3F8EF", fontSize: 19, fontWeight: "900", letterSpacing: 1.1 },
  tagline: { color: MUTED, fontSize: 8, letterSpacing: 1.1, marginTop: 3 },
  green: { color: GREEN },
  avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: "#1A2A13", borderWidth: 1, borderColor: "#567D36", alignItems: "center", justifyContent: "center" },
  avatarText: { color: GREEN, fontWeight: "900", fontSize: 15 },
  homeContent: { padding: 18, paddingBottom: 35 },
  hero: { backgroundColor: "#0B1209", borderColor: "#2A4022", borderWidth: 1, borderRadius: 20, padding: 18, marginBottom: 24 },
  heroTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  eyebrow: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.7 },
  streak: { color: "#FFD27A", fontSize: 10, fontWeight: "900" },
  heroTitle: { color: "#F4F8F0", fontSize: 27, lineHeight: 34, fontWeight: "900", marginTop: 17 },
  heroCopy: { color: "#AAB7A4", fontSize: 12, marginTop: 6 },
  statsRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 22, marginBottom: 18 },
  stat: { minWidth: 72, marginBottom: 8 },
  statValue: { color: "#F4F8F0", fontSize: 23, fontWeight: "900" },
  statLabel: { color: MUTED, fontSize: 8, fontWeight: "800", letterSpacing: 1, marginTop: 3 },
  progressHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  progressLabel: { color: MUTED, fontSize: 9, fontWeight: "800", letterSpacing: 1 },
  progressValue: { color: GREEN, fontSize: 10, fontWeight: "900" },
  progressTrack: { height: 6, borderRadius: 6, backgroundColor: "#263321", overflow: "hidden" },
  progressFill: { height: 6, backgroundColor: GREEN, borderRadius: 6 },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12, marginTop: 5 },
  sectionHeading: { color: "#F0F5EC", fontSize: 12, fontWeight: "900", letterSpacing: 1.3 },
  trackCount: { color: GREEN, fontSize: 9, fontWeight: "800" },
  pathCard: { flexDirection: "row", alignItems: "center", padding: 13, borderWidth: 1, borderColor: "#24321F", borderRadius: 15, backgroundColor: "#0B1009", marginBottom: 10 },
  pathIcon: { width: 43, height: 43, borderWidth: 1, borderRadius: 13, alignItems: "center", justifyContent: "center", backgroundColor: "#111A0F", marginRight: 12 },
  pathIconText: { fontSize: 13, fontWeight: "900" },
  pathInfo: { flex: 1 },
  pathTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  pathTitle: { color: "#F2F7EF", fontSize: 14, fontWeight: "800" },
  pathProgress: { color: GREEN, fontSize: 10, fontWeight: "900" },
  pathDescription: { color: MUTED, fontSize: 10, marginTop: 4 },
  pathBar: { height: 4, backgroundColor: "#253021", borderRadius: 4, overflow: "hidden", marginTop: 9 },
  pathBarFill: { height: 4, borderRadius: 4 },
  pathSub: { color: "#65735F", fontSize: 7, fontWeight: "900", letterSpacing: 1, marginTop: 6 },
  pathArrow: { color: GREEN, fontSize: 24, paddingLeft: 8 },
  adSlot: { marginTop: 14, borderWidth: 1, borderStyle: "dashed", borderColor: "#3A4A31", backgroundColor: "#0A0F08", borderRadius: 14, padding: 15 },
  adLabel: { color: "#7F8B79", fontSize: 8, fontWeight: "900", letterSpacing: 1.4 },
  adTitle: { color: "#E3EBDD", fontWeight: "800", fontSize: 13, marginTop: 7 },
  adCopy: { color: MUTED, fontSize: 10, lineHeight: 15, marginTop: 5 },
  footerNote: { color: "#52604E", textAlign: "center", fontSize: 9, letterSpacing: 1.1, marginTop: 22 },
  bottomNav: { minHeight: 61, borderTopWidth: 1, borderTopColor: "#1B2718", backgroundColor: "#080D07", flexDirection: "row", justifyContent: "space-around", alignItems: "center", paddingBottom: 4 },
  navItem: { alignItems: "center", justifyContent: "center", minWidth: 65, paddingVertical: 7 },
  navIcon: { color: MUTED, fontSize: 17, fontWeight: "900" },
  navLabel: { color: "#71806B", fontSize: 7, fontWeight: "900", letterSpacing: 0.8, marginTop: 3 },
  navLabelActive: { color: GREEN },
  topBarSpacer: { height: 1 },
  lessonContent: { padding: 18, paddingBottom: 35 },
  backText: { color: GREEN, fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  xpPill: { color: "#FFD27A", fontSize: 10, fontWeight: "900" },
  lessonTitle: { color: "#F4F8F0", fontSize: 29, fontWeight: "900", marginTop: 10, marginBottom: 14 },
  lessonProgress: { height: 6, borderRadius: 6, backgroundColor: "#243021", overflow: "hidden", marginBottom: 18 },
  lessonProgressFill: { height: 6, backgroundColor: GREEN },
  panel: { backgroundColor: "#0B1109", borderWidth: 1, borderColor: "#23321F", borderRadius: 16, padding: 15, marginBottom: 12 },
  sectionTitle: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.5, marginBottom: 10 },
  body: { color: "#D3DDD0", fontSize: 13, lineHeight: 21 },
  editor: { minHeight: 130, backgroundColor: "#050805", borderWidth: 1, borderColor: "#263723", borderRadius: 10, color: "#C9F99D", padding: 12, fontSize: 12, lineHeight: 19, fontFamily: "monospace" },
  question: { color: "#F1F5ED", fontSize: 14, fontWeight: "800", lineHeight: 21, marginBottom: 12 },
  option: { flexDirection: "row", alignItems: "center", padding: 12, borderWidth: 1, borderColor: "#263322", borderRadius: 10, marginBottom: 8, backgroundColor: "#080D07" },
  optionActive: { borderColor: GREEN, backgroundColor: "#14200F" },
  optionLetter: { color: GREEN, fontSize: 11, fontWeight: "900", width: 25 },
  optionText: { color: "#D6E0D2", fontSize: 12, flex: 1 },
  button: { backgroundColor: GREEN, borderRadius: 10, padding: 13, alignItems: "center", marginTop: 10 },
  buttonSecondary: { backgroundColor: "#172313", borderWidth: 1, borderColor: "#405B30" },
  buttonText: { color: "#091006", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  buttonTextSecondary: { color: GREEN },
  disabled: { opacity: 0.4 },
  success: { color: GREEN, fontSize: 12, lineHeight: 19, marginTop: 10 },
  notice: { color: "#F2C77B", fontSize: 11, lineHeight: 18, marginTop: 10 },
  pageContent: { padding: 20, paddingBottom: 35 },
  pageTitle: { color: "#F4F8F0", fontSize: 30, fontWeight: "900", marginTop: 8, marginBottom: 10 },
  profileName: { color: "#F4F8F0", fontSize: 21, fontWeight: "900", marginBottom: 8 },
  divider: { height: 1, backgroundColor: "#263322", marginVertical: 15 },
  muted: { color: MUTED, fontSize: 10, lineHeight: 16, marginTop: 12 },
  fieldWrap: { marginBottom: 12 },
  fieldLabel: { color: GREEN, fontSize: 9, fontWeight: "900", letterSpacing: 1.2, marginBottom: 7, marginTop: 5 },
  field: { backgroundColor: "#050805", borderWidth: 1, borderColor: "#2B3A26", borderRadius: 10, color: "#F0F5EC", padding: 12, fontSize: 13 },
  messageField: { minHeight: 105, textAlignVertical: "top" },
  projectEditor: { minHeight: 230, fontFamily: "monospace", lineHeight: 19 },
  linkText: { color: GREEN, fontSize: 10, fontWeight: "900", textAlign: "center", marginTop: 16 },
  noticeText: { color: "#F2C77B", fontSize: 11, lineHeight: 18, marginTop: 10 },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: "#2C3B27", borderRadius: 20, paddingVertical: 7, paddingHorizontal: 10, marginRight: 6, marginBottom: 7 },
  chipActive: { borderColor: GREEN, backgroundColor: "#1A2A13" },
  chipText: { color: "#C9D5C4", fontSize: 9, fontWeight: "700" }
});
