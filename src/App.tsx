import React, { useState, useEffect } from "react";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged,
  signInWithCustomToken,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  collection,
  onSnapshot,
} from "firebase/firestore";
import {
  Calendar,
  Lock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Download,
  BarChart3,
  X,
  Flame,
  Star,
  BookOpen,
  Copy,
  FileDown,
  User,
  ShoppingCart,
  Briefcase,
  Bot,
  Settings,
  Swords,
  ArrowLeft,
  Zap,
  Check,
  History,
  Target,
  Shield,
  BarChart2,
  Camera,
} from "lucide-react";

const firebaseConfig = {
  apiKey: "AIzaSyDZIEDwRpOOtYHqwpRlVsgC2AHYMojwoZM",
  authDomain: "realitytracker-3939393939.firebaseapp.com",
  projectId: "realitytracker-3939393939",
  storageBucket: "realitytracker-3939393939.firebasestorage.app",
  messagingSenderId: "522487820920",
  appId: "1:522487820920:web:bbaa9259c1e0694edcb38d",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = "habit-tracker-2026";

const getRealTodayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(d.getDate()).padStart(2, "0")}`;
};

const getDaysInMonth = (year: any, month: any) =>
  new Date(year, month + 1, 0).getDate();

const SHOP_ITEMS = [
  {
    id: "s1",
    name: "The Snooze Pass",
    desc: "Sleep in on Sunday without guilt.",
    cost: 5,
    expiryHours: 24,
    icon: "😴",
  },
  {
    id: "s2",
    name: "Guilt-Free Socials",
    desc: "30 Mins of guilt-free Instagram/Scroll.",
    cost: 8,
    expiryHours: 24,
    icon: "📱",
  },
  {
    id: "s3",
    name: "Guilt-Free Gamer",
    desc: "Play 2 hours of games without penalty.",
    cost: 10,
    expiryHours: 24,
    icon: "🎮",
  },
  {
    id: "s4",
    name: "Cheat Meal",
    desc: "One guilt-free junk food meal.",
    cost: 15,
    expiryHours: 48,
    icon: "🍔",
  },
  {
    id: "s5",
    name: "The Binge Pass",
    desc: "Watch one complete Netflix Series (No guilt).",
    cost: 25,
    expiryHours: 120,
    icon: "🍿",
  },
  {
    id: "s6",
    name: "The Eraser",
    desc: "Time-travel to change one past 'O' to 'X'.",
    cost: 30,
    expiryHours: 72,
    icon: "🧽",
  },
  {
    id: "s7",
    name: "Solo Release",
    desc: "Release but strictly without ANY visual triggers.",
    cost: 60,
    expiryHours: 24,
    icon: "🧘",
  },
  {
    id: "s8",
    name: "God Mode",
    desc: "Skip a whole day. Full rest, streak remains safe.",
    cost: 100,
    expiryHours: 168,
    icon: "⚡",
  },
  {
    id: "s9",
    name: "Digital Relapse",
    desc: "Full visual relapse (Fab with Video). Buy your sins.",
    cost: 150,
    expiryHours: 24,
    icon: "☠️",
  },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [todayStr] = useState(getRealTodayStr());
  const [currentRoute, setCurrentRoute] = useState("hub");
  const [trackerData, setTrackerData] = useState({});
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isEraserActive, setIsEraserActive] = useState(false);
  const [toast, setToast] = useState(null);

  const [profile, setProfile] = useState({
    name: "Prateek Maurya",
    stars: 0,
    geminiKey: "",
    inventory: [],
    dp: "", // New Profile Picture state
  });

  const [calYear, setCalYear] = useState(new Date().getFullYear());
  const [calMonth, setCalMonth] = useState(new Date().getMonth());
  const [reasonInput, setReasonInput] = useState("");
  const [summaryInput, setSummaryInput] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [exportStartDate, setExportStartDate] = useState(todayStr);
  const [exportEndDate, setExportEndDate] = useState(todayStr);
  const [copySuccess, setCopySuccess] = useState(false);

  const [chatMessages, setChatMessages] = useState([
    {
      role: "ai",
      text: "I am your Habit Tracker Coach. What's on your mind today?",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== "undefined" &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth Error:", err);
        setErrorMsg("Firebase Setup Needed: Please enable Anonymous Sign-in.");
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;
    const trackerRef = collection(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "tracker_data"
    );
    const unsubsTracker = onSnapshot(trackerRef, (snapshot) => {
      const dataMap = {};
      snapshot.forEach((docSnap) => {
        dataMap[docSnap.id] = docSnap.data();
      });
      setTrackerData(dataMap);
    });

    const profileRef = doc(
      db,
      "artifacts",
      appId,
      "users",
      user.uid,
      "rpg_profile",
      "data"
    );
    const unsubsProfile = onSnapshot(profileRef, (docSnap) => {
      if (docSnap.exists())
        setProfile((prev) => ({ ...prev, ...docSnap.data() }));
      else setDoc(profileRef, profile);
    });

    return () => {
      unsubsTracker();
      unsubsProfile();
    };
  }, [user]);

  useEffect(() => {
    const dayData = trackerData[selectedDate];
    setReasonInput(dayData?.reasonForO || "");
    setSummaryInput(dayData?.summary || "");
  }, [selectedDate, trackerData]);

  const showMessage = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateProfileFirebase = async (updates) => {
    const newProfile = { ...profile, ...updates };
    setProfile(newProfile);
    if (user && db) {
      const profileRef = doc(
        db,
        "artifacts",
        appId,
        "users",
        user.uid,
        "rpg_profile",
        "data"
      );
      await setDoc(profileRef, newProfile, { merge: true });
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // We use FileReader to read the image and draw it on a canvas to compress & crop it
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const size = 200; // Optimal size for DP
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");

        // Center Auto-Crop Logic
        let sourceX = 0,
          sourceY = 0,
          sourceWidth = img.width,
          sourceHeight = img.height;
        if (img.width > img.height) {
          sourceWidth = img.height;
          sourceX = (img.width - img.height) / 2;
        } else {
          sourceHeight = img.width;
          sourceY = (img.height - img.width) / 2;
        }

        ctx.drawImage(
          img,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          0,
          0,
          size,
          size
        );

        // Convert to Base64 heavily compressed to save space in Firestore
        const base64Data = canvas.toDataURL("image/jpeg", 0.8);
        updateProfileFirebase({ dp: base64Data });
        showMessage("Profile Picture Updated! 📸");
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const saveDayData = async (dateStr, tasks, reason, summary, star) => {
    const updatedDay = {
      tasks,
      reasonForO: reason || "",
      summary: summary || "",
      star: !!star,
    };
    setTrackerData((prev) => ({ ...prev, [dateStr]: updatedDay }));
    if (user && db) {
      const docRef = doc(
        db,
        "artifacts",
        appId,
        "users",
        user.uid,
        "tracker_data",
        dateStr
      );
      await setDoc(docRef, updatedDay, { merge: true });
    }
  };

  const checkPerfectDayBonus = (dateStr, tasks) => {
    const vals = Object.values(tasks);
    if (
      (vals.length === 6 || vals.length === 7) &&
      vals.every((v) => v === "X")
    ) {
      const dayData = trackerData[dateStr] || {};
      if (!dayData.perfectBonusClaimed) {
        updateProfileFirebase({ stars: profile.stars + 3 });
        saveDayData(
          dateStr,
          tasks,
          dayData.reasonForO,
          dayData.summary,
          dayData.star
        );
        if (user && db) {
          const docRef = doc(
            db,
            "artifacts",
            appId,
            "users",
            user.uid,
            "tracker_data",
            dateStr
          );
          setDoc(docRef, { perfectBonusClaimed: true }, { merge: true });
        }
        showMessage("🔥 +3 Stars for a PERFECT DAY!");
      }
    }
  };

  const handleTaskClick = async (taskId, value) => {
    const isToday = selectedDate === todayStr;
    const currentDayData = trackerData[selectedDate] || {
      tasks: {},
      reasonForO: "",
      summary: "",
    };

    // ERASER LOGIC (Editing past dates)
    if (!isToday) {
      if (isEraserActive) {
        if (
          currentDayData.tasks &&
          currentDayData.tasks[taskId] === "O" &&
          value === "X"
        ) {
          const updatedTasks = { ...currentDayData.tasks, [taskId]: value };
          saveDayData(
            selectedDate,
            updatedTasks,
            currentDayData.reasonForO,
            currentDayData.summary,
            currentDayData.star
          );

          const markedInv = profile.inventory.map((i) =>
            i.isEraserActiveFlag
              ? { ...i, status: "used", isEraserActiveFlag: false }
              : i
          );
          updateProfileFirebase({ inventory: markedInv });
          setIsEraserActive(false);
          showMessage("History Rewritten! 🧽 Eraser Consumed.");
          return;
        } else {
          return;
        }
      } else {
        return;
      }
    }

    const updatedTasks = { ...currentDayData.tasks, [taskId]: value };
    const hasO = Object.values(updatedTasks).includes("O");
    const newReason = hasO ? currentDayData.reasonForO : "";

    saveDayData(
      selectedDate,
      updatedTasks,
      newReason,
      currentDayData.summary,
      currentDayData.star
    );
    checkPerfectDayBonus(selectedDate, updatedTasks);
  };

  const handleStarClick = async () => {
    if (selectedDate !== todayStr) return;
    const currentDayData = trackerData[todayStr] || {
      tasks: {},
      reasonForO: "",
      summary: "",
    };
    if (!currentDayData.star) {
      updateProfileFirebase({ stars: profile.stars + 1 });
      saveDayData(
        todayStr,
        currentDayData.tasks,
        currentDayData.reasonForO,
        currentDayData.summary,
        true
      );
      showMessage("⭐ +1 Star Earned! Urge Defeated.");
    }
  };

  const buyItem = (item) => {
    if (profile.stars >= item.cost) {
      const now = new Date(`${todayStr}T00:00:00`);
      const expiry = new Date(
        now.getTime() + item.expiryHours * 60 * 60 * 1000
      );

      const newItem = {
        instanceId: Date.now().toString(),
        itemId: item.id,
        name: item.name,
        icon: item.icon,
        expiryTime: expiry.toISOString(),
        status: "active",
      };

      updateProfileFirebase({
        stars: profile.stars - item.cost,
        inventory: [...(profile.inventory || []), newItem],
      });
      showMessage(`Purchased: ${item.name}! Check Ongoing Plan.`);
    } else {
      showMessage("Not enough stars! Grind more. ⚔️");
    }
  };

  const useInventoryItem = (instanceId, itemName) => {
    if (itemName === "The Eraser") {
      setIsEraserActive(true);
      const markedInv = (profile.inventory || []).map((i) =>
        i.instanceId === instanceId ? { ...i, isEraserActiveFlag: true } : i
      );
      updateProfileFirebase({ inventory: markedInv });
      setCurrentRoute("arena");
      showMessage(
        "ERASER ARMED! Find a past date with 'FIX' badge to rewrite history."
      );
    } else {
      showMessage(`${itemName} Activated. Enjoy guilt-free!`);
      const markedInv = (profile.inventory || []).map((i) =>
        i.instanceId === instanceId ? { ...i, status: "used" } : i
      );
      updateProfileFirebase({ inventory: markedInv });
    }
  };

  const checkExpirations = () => {
    const now = new Date(`${todayStr}T00:00:00`).getTime();
    let changed = false;
    const currentInv = profile.inventory || [];

    const updated = currentInv.map((item) => {
      const status = item.status || "active";
      if (status === "active" && new Date(item.expiryTime).getTime() <= now) {
        changed = true;
        return { ...item, status: "expired" };
      }
      return { ...item, status };
    });

    if (changed) updateProfileFirebase({ inventory: updated });
    return updated;
  };

  const askCoach = async () => {
    if (!chatInput.trim()) return;
    const apiKey = profile.geminiKey;

    if (!apiKey) {
      showMessage("Please enter your Groq API Key in Command Center first!");
      setCurrentRoute("settings");
      return;
    }

    const cleanKey = apiKey.trim();
    const userMessage = { role: "user", text: chatInput };

    // FETCHING REAL-TIME DATA FOR AI
    const streaksData = getStreaks();
    const todayTasks = trackerData[todayStr]?.tasks || {};
    const todayCompleted = Object.values(todayTasks).filter(
      (v) => v === "X"
    ).length;
    const todayTotal =
      Object.values(todayTasks).length === 6 && !todayTasks.t7 ? 6 : 7;
    const activePerks =
      (profile.inventory || [])
        .filter((i) => i.status === "active")
        .map((i) => i.name)
        .join(", ") || "None";

    const formattedHistory = chatMessages.map((msg) => ({
      role: msg.role === "ai" ? "assistant" : "user",
      content: msg.text,
    }));

    formattedHistory.unshift({
      role: "system",
      content: `You are a wise, empathetic, yet firm Habit Tracker Coach for Prateek Maurya. You act like a caring mentor or a strict but loving older brother. If he shares emotional struggles, heartbreak, or personal problems, show genuine empathy, listen carefully, and comfort him like a true friend. Don't just tell him to 'grind' or 'click buttons' when he is sad. 

However, when it comes to his discipline, goals, and habits, keep him on track with firm, practical, and motivating advice. Balance warmth and understanding with a push for continuous growth. Keep responses impactful, conversational, and natural.

CRITICAL RULE: You have access to Prateek's real-time tracker data below. DO NOT mention this data in every single response. Act naturally. ONLY use this data intelligently if he asks about his progress, wants a reward, feels unmotivated, or asks for specific tracker-related advice. For example, if he is tired, suggest he use his stars to buy a reward. If he wants to quit, remind him of his streak. Otherwise, converse normally without constantly forcing his stats into the conversation.

--- CURRENT STATUS (DO NOT SHARE UNLESS RELEVANT) ---
Stars Available: ${profile.stars}
Perfect Day Streak: ${streaksData.perfect} days
Deep Study Streak: ${streaksData.study} days
Trigger-Free Streak: ${streaksData.trigger} days
Today's Progress: ${todayCompleted}/${todayTotal} tasks completed
Active Rewards/Perks: ${activePerks}
------------------------------------------------------`,
    });

    formattedHistory.push({ role: "user", content: userMessage.text });

    setChatMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setIsTyping(true);

    try {
      const response = await fetch(
        `https://api.groq.com/openai/v1/chat/completions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${cleanKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: formattedHistory,
          }),
        }
      );

      const data = await response.json();

      if (data.error) {
        if (
          data.error.message.includes("high demand") ||
          data.error.message.includes("rate limit")
        ) {
          // Auto-retry once on high demand
          setTimeout(askCoach, 2000);
          return;
        }
        setChatMessages((prev) => [
          ...prev,
          { role: "ai", text: `API Error: ${data.error.message}` },
        ]);
      } else {
        const aiText = data.choices[0].message.content;
        setChatMessages((prev) => [...prev, { role: "ai", text: aiText }]);
      }
    } catch (e) {
      setChatMessages((prev) => [
        ...prev,
        {
          role: "ai",
          text: "Coach is offline. Check your Groq API key or internet connection.",
        },
      ]);
    }

    setIsTyping(false);
  };

  const checkPunishment = () => {
    const d1 = new Date(todayStr);
    d1.setDate(d1.getDate() - 1);
    const d2 = new Date(todayStr);
    d2.setDate(d2.getDate() - 2);
    const str1 = `${d1.getFullYear()}-${String(d1.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d1.getDate()).padStart(2, "0")}`;
    const str2 = `${d2.getFullYear()}-${String(d2.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d2.getDate()).padStart(2, "0")}`;
    const data1 = trackerData[str1];
    const data2 = trackerData[str2];
    const hasFail1 = data1 && Object.values(data1.tasks || {}).includes("O");
    const hasFail2 = data2 && Object.values(data2.tasks || {}).includes("O");
    return hasFail1 && hasFail2;
  };

  const isPunished = checkPunishment();

  const CORE_TASKS = isPunished
    ? [
        {
          id: "t1",
          title: "Mind Control (PUNISHED)",
          desc: "10 Min Meditation (Doubled)",
        },
        {
          id: "t2",
          title: "Deep Study (PUNISHED)",
          desc: "2 Hr Minimum Focus (Doubled)",
        },
        {
          id: "t3",
          title: "Physical Push (PUNISHED)",
          desc: "2x Intense Workout",
        },
        { id: "t4", title: "Trigger Killer", desc: "No Phone in Bed" },
        { id: "t5", title: "Future Build", desc: "YT / Edit / Trade" },
        {
          id: "t6",
          title: "Spirituality (PUNISHED)",
          desc: "Prayer / Connection",
        },
        {
          id: "t7",
          title: "Home Duties (PUNISHED)",
          desc: "Chores / Cleaning",
        },
      ]
    : [
        { id: "t1", title: "Mind Control", desc: "5 Min Meditation" },
        { id: "t2", title: "Deep Study", desc: "1 Hr Minimum Focus" },
        { id: "t3", title: "Physical Push", desc: "Intense Workout" },
        { id: "t4", title: "Trigger Killer", desc: "No Phone in Bed" },
        { id: "t5", title: "Future Build", desc: "YT / Edit / Trade" },
        { id: "t6", title: "Spirituality", desc: "Prayer / Connection" },
        { id: "t7", title: "Home Duties", desc: "Chores / Cleaning" },
      ];

  const getStreaks = () => {
    let study = 0,
      trigger = 0,
      perfect = 0;
    let countStudy = true,
      countTrigger = true,
      countPerfect = true;
    let d = new Date(todayStr + "T00:00:00");

    for (let i = 0; i < 365; i++) {
      const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
      const data = trackerData[dStr];

      if (
        i === 0 &&
        (!data || !data.tasks || Object.keys(data.tasks).length === 0)
      ) {
        d.setDate(d.getDate() - 1);
        continue;
      }
      if (!data || !data.tasks) break;

      if (countStudy && data.tasks.t2 === "X") study++;
      else countStudy = false;
      if (countTrigger && data.tasks.t4 === "X") trigger++;
      else countTrigger = false;

      const vals = Object.values(data.tasks);
      if (
        countPerfect &&
        (vals.length === 6 || vals.length === 7) &&
        vals.every((v) => v === "X")
      )
        perfect++;
      else countPerfect = false;

      if (!countStudy && !countTrigger && !countPerfect) break;
      d.setDate(d.getDate() - 1);
    }
    return { study, trigger, perfect };
  };

  const streaks = getStreaks();
  let playerTitle = "🌱 Novice Tracker";
  if (streaks.perfect >= 21) playerTitle = "👑 Ascended Master";
  else if (streaks.perfect >= 7) playerTitle = "⚔️ Disciplined Warrior";
  else if (streaks.perfect >= 3) playerTitle = "🛡️ Focused Soldier";

  const getWeeklyData = (offset) => {
    const dataPoints = [];
    let d = new Date(todayStr + "T00:00:00");
    d.setDate(d.getDate() - offset * 7);

    for (let i = 0; i < 7; i++) {
      const dStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;
      const dayData = trackerData[dStr];
      let xCount = 0;
      let total = 7;

      if (dayData && dayData.tasks) {
        const vals = Object.values(dayData.tasks);
        xCount = vals.filter((v) => v === "X").length;
        total = vals.length === 6 ? 6 : 7;
      }

      const isCompleted =
        dayData && dayData.tasks && Object.keys(dayData.tasks).length > 0;

      dataPoints.unshift({
        date: dStr,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        percent: isCompleted ? Math.round((xCount / total) * 100) : 0,
        xCount,
        total,
        perfect: isCompleted && xCount === total,
        failed: isCompleted && Object.values(dayData.tasks).includes("O"),
      });
      d.setDate(d.getDate() - 1);
    }
    return dataPoints;
  };

  const getFilteredDates = () => {
    const sortedDates = Object.keys(trackerData).sort();
    return sortedDates.filter((d) => {
      if (exportStartDate && d < exportStartDate) return false;
      if (exportEndDate && d > exportEndDate) return false;
      return true;
    });
  };

  const EXPORT_TASK_NAMES = {
    t1: "Mind Control",
    t2: "Deep Study",
    t3: "Physical Push",
    t4: "Trigger Killer",
    t5: "Future Build",
    t6: "Spirituality",
    t7: "Home Duties",
  };

  const downloadExport = () => {
    const filteredDates = getFilteredDates();
    if (filteredDates.length === 0) {
      showMessage("No records found for this date range.");
      return;
    }

    let htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Habit Tracker Export</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #e2e8f0; background-color: #0f172a; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { color: #f8fafc; text-align: center; border-bottom: 3px solid #334155; padding-bottom: 10px; font-size: 24px; text-transform: uppercase; letter-spacing: 1px;}
        .day-card { background: #1e293b; border: 1px solid #334155; border-radius: 8px; padding: 20px; margin-bottom: 20px; box-shadow: 0 4px 6px rgba(0,0,0,0.3);}
        .date-title { font-size: 1.3em; font-weight: bold; color: #f8fafc; margin-bottom: 12px; border-bottom: 2px solid #334155; padding-bottom: 8px;}
        .win { color: #4ade80; font-weight: bold; }
        .loss { color: #f87171; font-weight: bold; }
        .perfect { background: rgba(74, 222, 128, 0.1); padding: 8px 12px; border-radius: 6px; color: #4ade80; font-weight: bold; display: inline-block; border: 1px solid rgba(74, 222, 128, 0.2); margin-top: 10px;}
        .reason { background: rgba(248, 113, 113, 0.1); padding: 12px; border-left: 4px solid #ef4444; margin-top: 10px; border-radius: 0 6px 6px 0; color: #fca5a5;}
        .summary { background: rgba(59, 130, 246, 0.1); padding: 12px; border-left: 4px solid #3b82f6; margin-top: 12px; border-radius: 0 6px 6px 0; color: #bfdbfe;}
        .star { background: rgba(234, 179, 8, 0.1); padding: 8px 12px; border-radius: 6px; color: #fde047; font-weight: bold; border: 1px solid rgba(234, 179, 8, 0.2); display: inline-block; margin-top: 10px;}
        ul { list-style-type: none; padding-left: 0; margin-top: 0;}
        li { margin-bottom: 8px; font-size: 1.05em; color: #cbd5e1;}
      </style>
    </head>
    <body>
      <h1>🔥 RPG Tracker Report</h1>
      <p style="text-align: center; color: #94a3b8; font-weight: bold;">Date Range: ${exportStartDate} to ${exportEndDate}</p>
    `;

    filteredDates.forEach((dateStr) => {
      const data = trackerData[dateStr];
      const dateFormatted = new Date(dateStr).toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      htmlContent += `<div class="day-card"><div class="date-title">📅 ${dateFormatted}</div><ul>`;
      let hasTasks = false,
        allX = true;

      Object.keys(EXPORT_TASK_NAMES).forEach((taskId) => {
        const status = data.tasks?.[taskId];
        if (status) {
          hasTasks = true;
          htmlContent += `<li><span class="${
            status === "X" ? "win" : "loss"
          }">${status === "X" ? "✅ [WIN]" : "❌ [LOSS]"}</span> - <strong>${
            EXPORT_TASK_NAMES[taskId]
          }</strong></li>`;
          if (status === "O") allX = false;
        }
      });
      htmlContent += `</ul>`;

      if (hasTasks) {
        if (allX)
          htmlContent += `<div class="perfect">🔥 PERFECT DAY Achieved</div>`;
        else
          htmlContent += `<div class="reason"><strong>⚠️ Failure Reason:</strong> ${
            data.reasonForO || "No reason provided."
          }</div>`;
      }
      if (data.star)
        htmlContent += `<div class="star">⭐ WILLPOWER STAR AWARDED</div>`;
      if (data.summary)
        htmlContent += `<div class="summary"><strong>📖 Personal Diary:</strong><br/>${data.summary.replace(
          /\n/g,
          "<br/>"
        )}</div>`;
      htmlContent += `</div>`;
    });

    htmlContent += `</body></html>`;

    const element = document.createElement("a");
    const file = new Blob([htmlContent], { type: "text/html" });
    element.href = URL.createObjectURL(file);
    element.download = `RPG_Tracker_${exportStartDate}_to_${exportEndDate}.html`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    showMessage("Export Downloaded Successfully!");
  };

  const copyTextExport = () => {
    const filteredDates = getFilteredDates();
    if (filteredDates.length === 0) {
      showMessage("No records found to copy.");
      return;
    }

    let textContent = `🔥 RPG TRACKER REPORT\nDate Range: ${exportStartDate} to ${exportEndDate}\n\n`;

    filteredDates.forEach((dateStr) => {
      const data = trackerData[dateStr];
      const dateFormatted = new Date(dateStr).toLocaleDateString("en-US", {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric",
      });

      textContent += `📅 ${dateFormatted}\n`;
      let hasTasks = false,
        allX = true;

      Object.keys(EXPORT_TASK_NAMES).forEach((taskId) => {
        const status = data.tasks?.[taskId];
        if (status) {
          hasTasks = true;
          textContent += `   ${status === "X" ? "✅" : "❌"} ${
            EXPORT_TASK_NAMES[taskId]
          }\n`;
          if (status === "O") allX = false;
        }
      });

      if (hasTasks) {
        if (allX) textContent += `   🔥 PERFECT DAY\n`;
        else textContent += `   ⚠️ Reason: ${data.reasonForO || "None"}\n`;
      }
      if (data.star) textContent += `   ⭐ STAR EARNED\n`;
      if (data.summary) textContent += `   📖 Diary: ${data.summary}\n`;
      textContent += `\n`;
    });

    navigator.clipboard.writeText(textContent).then(() => {
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
      showMessage("Data Copied to Clipboard!");
    });
  };

  const renderHub = () => (
    <div className="space-y-6 pb-10">
      {/* Premium Header Layout */}
      <div className="bg-gray-900 border border-gray-800 p-4 md:p-6 rounded-2xl flex flex-row items-center justify-between shadow-xl relative overflow-hidden gap-2 md:gap-4">
        <div className="absolute top-0 right-0 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl"></div>
        <div className="flex items-center gap-3 md:gap-4 z-10 flex-shrink min-w-0">
          <div className="w-12 h-12 md:w-16 md:h-16 flex-shrink-0 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 p-0.5 shadow-lg">
            <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center border-2 border-gray-900 text-2xl md:text-3xl overflow-hidden">
              {profile.dp ? (
                <img
                  src={profile.dp}
                  alt="User DP"
                  className="w-full h-full object-cover"
                />
              ) : (
                "🦊"
              )}
            </div>
          </div>
          <div className="min-w-0 overflow-hidden">
            <h1 className="text-lg md:text-2xl font-bold text-white tracking-wide truncate">
              {profile.name}
            </h1>
            <p className="text-blue-400 text-[10px] md:text-sm font-bold uppercase tracking-wider truncate">
              {playerTitle} • Lvl {Math.floor(profile.stars / 10) + 1}
            </p>
          </div>
        </div>

        {/* Stars fixed at Top Right next to Profile */}
        <div className="bg-gray-950 border border-yellow-600/30 px-3 md:px-5 py-2 md:py-3 rounded-xl flex items-center gap-1.5 md:gap-3 z-10 shadow-lg flex-shrink-0">
          <span className="text-lg md:text-2xl drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">
            ⭐
          </span>
          <span className="text-yellow-400 font-black text-lg md:text-2xl">
            {profile.stars}
          </span>
        </div>
      </div>

      {/* Grid Layout - 100% Symmetrical */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Arena & Shop Side by Side on PC, Stacked on Mobile with Same Width */}
        <button
          onClick={() => setCurrentRoute("arena")}
          className="bg-gradient-to-br from-blue-900 to-blue-950 border border-blue-700/50 p-6 rounded-2xl text-left hover:scale-[1.02] transition-transform shadow-lg group relative overflow-hidden"
        >
          <Swords
            size={120}
            className="absolute -right-4 -bottom-4 opacity-10 text-blue-400 group-hover:scale-110 group-hover:opacity-20 transition-all duration-500"
          />
          <Swords
            size={32}
            className="text-blue-400 mb-3 group-hover:text-white transition-colors relative z-10"
          />
          <h2 className="text-2xl font-bold text-white relative z-10">
            Enter Arena
          </h2>
          <p className="text-blue-200/60 text-sm mt-1 relative z-10">
            Execute daily tasks & conquer levels.
          </p>
        </button>

        <button
          onClick={() => setCurrentRoute("shop")}
          className="bg-gradient-to-br from-purple-900 to-purple-950 border border-purple-700/50 p-6 rounded-2xl text-left hover:scale-[1.02] transition-transform shadow-lg group relative overflow-hidden"
        >
          <ShoppingCart
            size={110}
            className="absolute -right-4 -bottom-4 opacity-10 text-purple-400 group-hover:scale-110 group-hover:opacity-20 transition-all duration-500"
          />
          <ShoppingCart
            size={32}
            className="text-purple-400 mb-3 group-hover:text-white transition-colors relative z-10"
          />
          <h2 className="text-2xl font-bold text-white relative z-10">
            Reward Shop
          </h2>
          <p className="text-purple-200/60 text-sm mt-1 relative z-10">
            Spend hard-earned stars.
          </p>
        </button>

        {/* Analytics full width */}
        <button
          onClick={() => setCurrentRoute("analysis")}
          className="col-span-1 md:col-span-2 bg-gray-900 border border-gray-800 hover:border-orange-500/50 p-6 rounded-2xl text-left transition-colors shadow-lg group relative overflow-hidden"
        >
          <BarChart2
            size={120}
            className="absolute -right-4 -bottom-4 opacity-[0.03] text-orange-400 group-hover:scale-110 group-hover:opacity-[0.08] transition-all duration-500"
          />
          <div className="flex items-center gap-4 relative z-10">
            <div className="bg-gray-950 p-4 rounded-xl border border-gray-800 group-hover:border-orange-500/50 transition-colors">
              <BarChart2 size={32} className="text-orange-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">
                Performance Analytics
              </h2>
              <p className="text-gray-400 text-sm mt-1">
                Track your streaks, graphical charts & historical weekly data.
              </p>
            </div>
          </div>
        </button>

        {/* Plan & Coach */}
        <button
          onClick={() => setCurrentRoute("plan")}
          className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 hover:border-green-500/50 p-6 rounded-2xl text-left transition-colors shadow-lg group relative overflow-hidden"
        >
          <Briefcase
            size={90}
            className="absolute -right-4 -bottom-4 opacity-[0.03] text-green-400 group-hover:scale-110 group-hover:opacity-[0.08] transition-all duration-500"
          />
          <Briefcase size={28} className="text-green-400 mb-2 relative z-10" />
          <h2 className="text-lg font-bold text-white relative z-10">
            Ongoing Plan
          </h2>
          <p className="text-gray-400 text-xs mt-1 relative z-10">
            Active inventory & history.
          </p>
        </button>

        <button
          onClick={() => setCurrentRoute("coach")}
          className="bg-gradient-to-br from-gray-900 to-gray-950 border border-gray-800 hover:border-cyan-500/50 p-6 rounded-2xl text-left transition-colors shadow-lg group relative overflow-hidden"
        >
          <Bot
            size={90}
            className="absolute -right-4 -bottom-4 opacity-[0.03] text-cyan-400 group-hover:scale-110 group-hover:opacity-[0.08] transition-all duration-500"
          />
          <Bot size={28} className="text-cyan-400 mb-2 relative z-10" />
          <h2 className="text-lg font-bold text-white relative z-10">
            Habit Tracker Coach
          </h2>
          <p className="text-gray-400 text-xs mt-1 relative z-10">
            Your AI Mentor.
          </p>
        </button>

        {/* Sub Tools Row */}
        <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setCurrentRoute("vault")}
            className="bg-gray-900 border border-gray-700 hover:bg-gray-800 p-4 rounded-xl flex items-center justify-center md:justify-start gap-3 shadow-md transition-colors"
          >
            <Download size={20} className="text-gray-400" />
            <span className="text-white font-bold text-sm">Data Vault</span>
          </button>
          <button
            onClick={() => setCurrentRoute("settings")}
            className="bg-gray-900 border border-gray-700 hover:bg-gray-800 p-4 rounded-xl flex items-center justify-center md:justify-start gap-3 shadow-md transition-colors"
          >
            <Settings size={20} className="text-gray-400" />
            <span className="text-white font-bold text-sm">Command Center</span>
          </button>
        </div>
      </div>
    </div>
  );

  const renderAnalysis = () => {
    const weeklyData = getWeeklyData(weekOffset);
    const weekStart = weeklyData[0].date;
    const weekEnd = weeklyData[6].date;

    return (
      <div className="space-y-6 pb-20 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={() => setCurrentRoute("hub")}
            className="p-2 bg-gray-800 rounded-lg text-white hover:bg-gray-700"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart2 className="text-orange-400" /> Analytics Dashboard
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-orange-950/60 to-gray-900 border border-orange-700/50 p-5 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <Flame size={100} />
            </div>
            <span className="text-orange-400 font-bold flex items-center gap-2 mb-1 uppercase tracking-wider text-xs">
              <Flame size={16} /> Perfect Day Streak
            </span>
            <span className="text-5xl font-black text-white drop-shadow-md">
              {streaks.perfect}{" "}
              <span className="text-lg text-gray-500 font-normal">days</span>
            </span>
          </div>

          <div className="bg-gradient-to-br from-blue-950/60 to-gray-900 border border-blue-700/50 p-5 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <Target size={100} />
            </div>
            <span className="text-blue-400 font-bold flex items-center gap-2 mb-1 uppercase tracking-wider text-xs">
              <Target size={16} /> Deep Study Streak
            </span>
            <span className="text-5xl font-black text-white drop-shadow-md">
              {streaks.study}{" "}
              <span className="text-lg text-gray-500 font-normal">days</span>
            </span>
          </div>

          <div className="bg-gradient-to-br from-yellow-950/60 to-gray-900 border border-yellow-700/50 p-5 rounded-2xl shadow-lg relative overflow-hidden">
            <div className="absolute -right-4 -bottom-4 opacity-10">
              <Shield size={100} />
            </div>
            <span className="text-yellow-400 font-bold flex items-center gap-2 mb-1 uppercase tracking-wider text-xs">
              <Shield size={16} /> Trigger Free Streak
            </span>
            <span className="text-5xl font-black text-white drop-shadow-md">
              {streaks.trigger}{" "}
              <span className="text-lg text-gray-500 font-normal">days</span>
            </span>
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 border-b border-gray-800 pb-4">
            <h3 className="font-bold text-white text-lg flex items-center gap-2">
              Weekly Chart Focus
            </h3>
            <div className="flex items-center gap-4 bg-gray-950 p-1.5 rounded-xl border border-gray-800">
              <button
                onClick={() => setWeekOffset((prev) => prev + 1)}
                className="p-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white transition-colors flex items-center gap-1 text-xs font-bold"
              >
                <ChevronLeft size={16} /> PAST
              </button>
              <div className="text-center min-w-[120px]">
                <p className="text-xs text-gray-400 font-bold tracking-widest">
                  {weekStart} <br />
                  <span className="text-gray-600">to</span>
                  <br /> {weekEnd}
                </p>
              </div>
              <button
                onClick={() => setWeekOffset((prev) => Math.max(0, prev - 1))}
                disabled={weekOffset === 0}
                className={`p-2 rounded-lg transition-colors flex items-center gap-1 text-xs font-bold ${
                  weekOffset === 0
                    ? "bg-gray-950 text-gray-700 cursor-not-allowed"
                    : "bg-gray-800 hover:bg-gray-700 text-white"
                }`}
              >
                NEXT <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="flex justify-between items-end h-64 mb-4 gap-2 px-2 md:px-8">
            {weeklyData.map((day, i) => {
              let barColor = "bg-gray-800";
              if (day.perfect)
                barColor = "bg-green-500 shadow-[0_0_15px_rgba(34,197,94,0.6)]";
              else if (day.failed) barColor = "bg-red-500";
              else if (day.percent > 0) barColor = "bg-yellow-400";

              return (
                <div
                  key={i}
                  className="flex flex-col items-center w-full group relative h-full justify-end"
                >
                  <div className="opacity-0 group-hover:opacity-100 absolute bottom-[calc(100%+10px)] bg-gray-800 text-white text-xs py-1.5 px-3 rounded-lg border border-gray-600 pointer-events-none transition-all z-10 whitespace-nowrap shadow-xl">
                    <span className="block font-bold text-center mb-1 border-b border-gray-600 pb-1">
                      {day.date}
                    </span>
                    Score: {day.percent}% <br />
                    Wins: {day.xCount} out of {day.total}
                  </div>

                  <span className="text-[10px] md:text-xs text-gray-400 mb-2 font-bold">
                    {day.percent}%
                  </span>
                  <div className="w-full max-w-[40px] bg-gray-950 rounded-t-xl relative flex justify-end flex-col overflow-hidden h-[80%] border-b-2 border-gray-800">
                    <div
                      className={`w-full rounded-t-xl transition-all duration-700 ease-out ${barColor}`}
                      style={{
                        height: `${day.percent}%`,
                        minHeight: day.percent > 0 ? "4px" : "0",
                      }}
                    ></div>
                  </div>
                  <span
                    className={`text-[10px] md:text-xs mt-3 font-bold uppercase tracking-widest ${
                      day.date === todayStr
                        ? "text-white bg-gray-800 px-2 py-1 rounded"
                        : "text-gray-500"
                    }`}
                  >
                    {day.label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-4 text-xs font-bold text-gray-500 border-t border-gray-800 pt-4">
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-green-500 rounded-sm"></div> Perfect
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-yellow-400 rounded-sm"></div> Partial
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-red-500 rounded-sm"></div> Failed
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 bg-gray-800 rounded-sm"></div> Rest
            </span>
          </div>
        </div>
      </div>
    );
  };

  const renderArena = () => {
    const daysInMonth = getDaysInMonth(calYear, calMonth);
    const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    return (
      <div className="space-y-6 pb-20 max-w-xl mx-auto">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={() => setCurrentRoute("hub")}
            className="p-2 bg-gray-800 rounded-lg text-white"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white">Level Map</h2>
        </div>

        {isEraserActive && (
          <div className="bg-red-950 border border-red-500 text-white font-bold p-4 rounded-xl text-center shadow-[0_0_15px_rgba(239,68,68,0.3)]">
            🧽 ERASER ARMED: Click on any past date marked with{" "}
            <span className="text-red-400 bg-red-900/50 px-1 rounded mx-1 animate-pulse">
              FIX
            </span>{" "}
            to rewrite it.
          </div>
        )}

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-2xl">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => {
                if (calMonth === 0) {
                  setCalMonth(11);
                  setCalYear((y) => y - 1);
                } else setCalMonth((m) => m - 1);
              }}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded transition text-white"
            >
              <ChevronLeft size={20} />
            </button>
            <h2 className="text-lg font-bold text-white uppercase tracking-wider">
              {monthNames[calMonth]} {calYear}
            </h2>
            <button
              onClick={() => {
                if (calMonth === 11) {
                  setCalMonth(0);
                  setCalYear((y) => y + 1);
                } else setCalMonth((m) => m + 1);
              }}
              className="p-2 bg-gray-800 hover:bg-gray-700 rounded transition text-white"
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-gray-500 mb-3">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
              <div key={i}>{d}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-2">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const dateStr = `${calYear}-${String(calMonth + 1).padStart(
                2,
                "0"
              )}-${String(day).padStart(2, "0")}`;
              const isDayToday = dateStr === todayStr;
              const isFuture = dateStr > todayStr;
              const isPast = dateStr < todayStr;
              const dayData = trackerData[dateStr];

              let bgColor = "bg-gray-950";
              let textColor = "text-gray-400";
              let borderClass = "border border-gray-800";

              let hasFailure = false;

              if (dayData && dayData.tasks) {
                const vals = Object.values(dayData.tasks);
                if (vals.length > 0) {
                  if (vals.includes("O")) {
                    bgColor = "bg-red-950/30";
                    borderClass = "border border-red-900/50";
                    textColor = "text-red-400";
                    hasFailure = true;
                  } else if (
                    vals.every((v) => v === "X") &&
                    (vals.length === 6 || vals.length === 7)
                  ) {
                    bgColor = "bg-green-900/20";
                    borderClass = "border border-green-700/50";
                    textColor = "text-green-400 font-bold";
                  } else {
                    bgColor = "bg-yellow-900/20";
                    borderClass = "border border-yellow-700/50";
                    textColor = "text-yellow-400";
                  }
                }
              }

              if (isDayToday) {
                bgColor = "bg-blue-600";
                borderClass =
                  "border-2 border-blue-400 shadow-[0_0_10px_rgba(37,99,235,0.8)]";
                textColor = "text-white font-black";
              }

              const showFixBadge = isEraserActive && hasFailure && isPast;

              return (
                <button
                  key={day}
                  disabled={isFuture && !showFixBadge}
                  onClick={() => {
                    if (isFuture) return;
                    setSelectedDate(dateStr);
                    setCurrentRoute("tracker");
                  }}
                  className={`aspect-square flex flex-col items-center justify-center rounded-xl relative transition-all ${
                    isFuture
                      ? "opacity-20 cursor-not-allowed"
                      : "hover:bg-gray-800 cursor-pointer"
                  } ${bgColor} ${borderClass} ${textColor} ${
                    showFixBadge ? "ring-2 ring-red-500 scale-105 z-10" : ""
                  }`}
                >
                  {showFixBadge && (
                    <span className="absolute -top-2 -left-2 text-[9px] bg-red-600 text-white font-bold px-1.5 py-0.5 rounded animate-pulse shadow-[0_0_5px_rgba(239,68,68,1)] z-20">
                      FIX
                    </span>
                  )}
                  {dayData && dayData.star && (
                    <span className="absolute top-1 right-1 text-[10px] text-yellow-400 drop-shadow-[0_0_2px_rgba(234,179,8,1)]">
                      ★
                    </span>
                  )}
                  <span className="z-10">{day}</span>
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              setSelectedDate(todayStr);
              const [y, m] = todayStr.split("-");
              setCalYear(parseInt(y));
              setCalMonth(parseInt(m) - 1);
              setCurrentRoute("tracker");
            }}
            className="w-full mt-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition shadow-[0_0_15px_rgba(37,99,235,0.3)]"
          >
            Jump to Today's Level
          </button>
        </div>
      </div>
    );
  };

  const renderTracker = () => {
    const isToday = selectedDate === todayStr;
    const isPast = selectedDate < todayStr;
    const currentDayData = trackerData[selectedDate] || {
      tasks: {},
      reasonForO: "",
      summary: "",
    };
    const hasFailures = Object.values(currentDayData.tasks).includes("O");
    const currentTaskVals = Object.values(currentDayData.tasks);
    const xCount = currentTaskVals.filter((v) => v === "X").length;

    const maxTasks =
      currentTaskVals.length === 6 && !currentDayData.tasks?.t7 ? 6 : 7;
    const progressPercent = Math.round((xCount / maxTasks) * 100) || 0;
    const isPerfectDay = progressPercent === 100;

    let progressColor = "bg-red-600";
    if (isPerfectDay)
      progressColor = "bg-green-500 shadow-[0_0_12px_rgba(34,197,94,0.8)]";
    else if (progressPercent >= 80) progressColor = "bg-lime-500";
    else if (progressPercent >= 60) progressColor = "bg-yellow-400";
    else if (progressPercent > 0) progressColor = "bg-red-500";
    else progressColor = "bg-transparent";

    return (
      <div className="space-y-6 pb-20 max-w-2xl mx-auto">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={() => setCurrentRoute("arena")}
            className="p-2 bg-gray-800 rounded-lg text-white"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white">{selectedDate}</h2>
          {isToday && (
            <span className="px-3 py-1 bg-green-900/50 text-green-400 text-xs font-bold rounded-full border border-green-700">
              Active Level
            </span>
          )}
          {isPast && !isEraserActive && (
            <span className="px-3 py-1 bg-gray-800 text-gray-400 text-xs font-bold rounded-full border border-gray-700">
              History (Read Only)
            </span>
          )}
          {isPast && isEraserActive && hasFailures && (
            <span className="px-3 py-1 bg-red-900 text-red-200 text-xs font-bold rounded-full border border-red-500 animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]">
              Eraser Edit Mode
            </span>
          )}
        </div>

        <div
          className={`${
            isPunished
              ? "bg-red-900/10 border-red-800/50"
              : "bg-gray-900 border-gray-800"
          } border rounded-2xl p-6 shadow-2xl`}
        >
          <div className="mb-6">
            <div className="flex justify-between text-xs font-bold mb-2">
              <span className="text-gray-400 uppercase tracking-wide">
                Daily Progress
              </span>
              <span className="text-white">{progressPercent}%</span>
            </div>
            <div className="w-full bg-gray-950 border border-gray-800 rounded-full h-3">
              <div
                className={`h-3 rounded-full transition-all duration-700 ease-out ${progressColor}`}
                style={{ width: `${progressPercent}%` }}
              ></div>
            </div>
          </div>

          <div className="space-y-3">
            {CORE_TASKS.map((task) => {
              if (
                isPast &&
                task.id === "t7" &&
                !currentDayData.tasks?.t7 &&
                currentTaskVals.length === 6
              )
                return null;

              const status = currentDayData.tasks[task.id];
              const canInteract =
                isToday || (isPast && isEraserActive && status === "O");

              return (
                <div
                  key={task.id}
                  className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
                    status === "X"
                      ? "border-green-900/50 bg-green-900/10"
                      : status === "O"
                      ? "border-red-900/50 bg-red-900/10"
                      : "border-gray-800 bg-gray-950/50"
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-white">{task.title}</h3>
                    <p className="text-sm text-gray-400">{task.desc}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleTaskClick(task.id, "X")}
                      disabled={!canInteract}
                      className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all ${
                        status === "X"
                          ? "bg-green-600 text-white"
                          : "bg-gray-800 text-gray-500"
                      } ${
                        !canInteract && status !== "X"
                          ? "opacity-30 cursor-not-allowed"
                          : ""
                      } ${
                        canInteract && !isToday && status === "O"
                          ? "hover:bg-green-600 hover:text-white ring-2 ring-red-500 animate-pulse"
                          : ""
                      }`}
                    >
                      <CheckCircle2 size={24} />
                    </button>
                    <button
                      onClick={() => handleTaskClick(task.id, "O")}
                      disabled={!isToday}
                      className={`w-12 h-12 flex items-center justify-center rounded-xl transition-all ${
                        status === "O"
                          ? "bg-red-600 text-white"
                          : "bg-gray-800 text-gray-500"
                      } ${
                        !isToday && status !== "O"
                          ? "opacity-30 cursor-not-allowed"
                          : ""
                      }`}
                    >
                      <XCircle size={24} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className={`mt-6 p-4 rounded-xl border transition-all flex flex-col md:flex-row items-center justify-between gap-4 ${
              currentDayData.star
                ? "bg-yellow-500/15 border-yellow-500 text-yellow-100"
                : "bg-gray-950/80 border-yellow-700/30 text-gray-300"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-3xl">⭐</span>
              <div>
                <h3 className="font-bold text-white">Willpower Star</h3>
                <p className="text-xs text-gray-400 mt-1">
                  Craving killed? Tap here.
                </p>
              </div>
            </div>
            <button
              onClick={handleStarClick}
              disabled={!isToday}
              className={`px-5 py-3 rounded-xl font-bold transition-all ${
                currentDayData.star
                  ? "bg-yellow-500 text-black"
                  : "bg-gray-800 text-yellow-400 border border-yellow-600/50"
              } ${!isToday && "opacity-50"}`}
            >
              {currentDayData.star ? "Claimed ★" : "Claim +1 ★"}
            </button>
          </div>

          {(hasFailures || (isPast && currentDayData.reasonForO)) && (
            <div className="mt-6 p-4 bg-red-950/30 border border-red-900/50 rounded-xl">
              <h3 className="text-red-400 mb-2 font-bold flex items-center gap-2">
                <AlertTriangle size={18} /> Reason for Failure
              </h3>
              <textarea
                disabled={!isToday}
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
                onBlur={() =>
                  saveDayData(
                    selectedDate,
                    currentDayData.tasks,
                    reasonInput,
                    currentDayData.summary,
                    currentDayData.star
                  )
                }
                className="w-full bg-black/50 border border-red-900/50 rounded-lg p-3 text-white outline-none focus:border-red-500"
                rows="2"
              />
            </div>
          )}

          <div className="mt-6 p-4 bg-gray-950/50 border border-gray-800 rounded-xl">
            <h3 className="text-blue-400 mb-2 font-bold flex items-center gap-2">
              <BookOpen size={18} /> Daily Summary
            </h3>
            <textarea
              disabled={!isToday}
              value={summaryInput}
              onChange={(e) => setSummaryInput(e.target.value)}
              onBlur={() =>
                saveDayData(
                  selectedDate,
                  currentDayData.tasks,
                  currentDayData.reasonForO,
                  summaryInput,
                  currentDayData.star
                )
              }
              className="w-full bg-black/50 border border-gray-800 rounded-lg p-3 text-white outline-none focus:border-blue-500"
              rows="3"
            />
          </div>
        </div>
      </div>
    );
  };

  const renderShop = () => (
    <div className="space-y-6 pb-20 max-w-4xl mx-auto">
      <div className="flex items-center gap-4 mb-2">
        <button
          onClick={() => setCurrentRoute("hub")}
          className="p-2 bg-gray-800 rounded-lg text-white"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShoppingCart className="text-purple-400" /> Reward Shop
        </h2>
      </div>
      <div className="bg-gray-900 border border-yellow-600/30 p-4 rounded-xl flex items-center justify-between shadow-lg">
        <span className="text-gray-300 font-bold">Your Wallet:</span>
        <div className="flex items-center gap-2">
          <span className="text-xl drop-shadow-[0_0_10px_rgba(234,179,8,0.8)]">
            ⭐
          </span>
          <span className="text-yellow-400 font-black text-2xl">
            {profile.stars}
          </span>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {SHOP_ITEMS.map((item) => (
          <div
            key={item.id}
            className="bg-gray-900 p-5 rounded-2xl border border-gray-800 hover:border-gray-700 flex flex-col justify-between transition-colors shadow-lg"
          >
            <div className="flex items-start gap-4 mb-4">
              <span className="text-4xl bg-gray-950 p-3 rounded-xl border border-gray-800">
                {item.icon}
              </span>
              <div>
                <h3 className="font-bold text-white text-lg">{item.name}</h3>
                <p className="text-sm text-gray-400 mt-1">{item.desc}</p>
                <span className="text-xs font-bold text-blue-400 mt-2 block">
                  Expires in {item.expiryHours} Hrs after claim
                </span>
              </div>
            </div>
            <button
              onClick={() => buyItem(item)}
              className="w-full bg-gray-950 border border-yellow-600/50 py-3 rounded-xl hover:bg-gray-800 transition-colors flex items-center justify-center gap-2 group"
            >
              <span className="text-white font-bold text-sm">
                Buy for {item.cost}
              </span>
              <span className="group-hover:scale-110 transition-transform">
                ⭐
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );

  const renderOngoingPlan = () => {
    const allItems = checkExpirations();
    const activeItems = allItems.filter((i) => i.status === "active");
    const historyItems = allItems
      .filter((i) => i.status !== "active")
      .reverse();

    return (
      <div className="space-y-6 pb-20 max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-2">
          <button
            onClick={() => setCurrentRoute("hub")}
            className="p-2 bg-gray-800 rounded-lg text-white"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Briefcase className="text-green-400" /> Ongoing Plan & History
          </h2>
        </div>

        <h3 className="text-gray-400 font-bold uppercase tracking-wider text-sm mt-4 border-b border-gray-800 pb-2">
          Active Perks
        </h3>
        {activeItems.length === 0 ? (
          <div className="text-center p-10 bg-gray-900/50 rounded-2xl border border-gray-800 border-dashed">
            <p className="text-gray-400 font-bold mb-2">No active perks.</p>
            <p className="text-sm text-gray-500">
              Visit the Reward Shop to buy your freedom.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeItems.map((item) => {
              const hrsLeft = Math.max(
                0,
                Math.floor(
                  (new Date(item.expiryTime) -
                    new Date(`${todayStr}T00:00:00`)) /
                    (1000 * 60 * 60)
                )
              );
              return (
                <div
                  key={item.instanceId}
                  className="bg-gray-900 p-5 rounded-2xl border border-gray-700 flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-green-900/20 rounded-full blur-xl"></div>
                  <div className="flex items-start gap-4 mb-4 z-10">
                    <span className="text-3xl bg-gray-950 p-3 rounded-xl border border-gray-800">
                      {item.icon}
                    </span>
                    <div>
                      <h3 className="font-bold text-white text-lg">
                        {item.name}
                      </h3>
                      <p
                        className={`text-sm font-bold mt-1 ${
                          hrsLeft < 12
                            ? "text-red-400 animate-pulse"
                            : "text-green-400"
                        }`}
                      >
                        Expires in {hrsLeft} Hours
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => useInventoryItem(item.instanceId, item.name)}
                    className="w-full bg-green-700/80 hover:bg-green-600 border border-green-500 text-white font-bold py-3 rounded-xl transition-colors z-10 shadow-lg"
                  >
                    {item.name === "The Eraser" ? "Arm Eraser" : "Mark as Used"}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {historyItems.length > 0 && (
          <div className="mt-10">
            <h3 className="text-gray-400 font-bold uppercase tracking-wider text-sm mb-4 border-b border-gray-800 pb-2 flex items-center gap-2">
              <History size={16} /> History Log
            </h3>
            <div className="space-y-2">
              {historyItems.map((item) => (
                <div
                  key={item.instanceId}
                  className="flex items-center justify-between bg-gray-900/30 p-3 rounded-xl border border-gray-800"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl opacity-50 grayscale">
                      {item.icon}
                    </span>
                    <div>
                      <span className="text-gray-300 font-semibold block text-sm">
                        {item.name}
                      </span>
                      <span className="text-gray-600 text-[10px]">
                        Claimed ID: {item.instanceId.slice(-6)}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-black px-2.5 py-1 rounded tracking-widest ${
                      item.status === "used"
                        ? "bg-green-900/20 text-green-500 border border-green-900"
                        : "bg-red-900/20 text-red-500 border border-red-900"
                    }`}
                  >
                    {item.status.toUpperCase()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderCoach = () => (
    <div className="flex flex-col h-[80vh] max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => setCurrentRoute("hub")}
          className="p-2 bg-gray-800 rounded-lg text-white"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Bot className="text-blue-400" /> Habit Tracker Coach
        </h2>
      </div>
      <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden flex flex-col shadow-2xl">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {chatMessages.map((msg, i) => (
            <div
              key={i}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[85%] md:max-w-[75%] p-4 rounded-2xl shadow-md ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-tr-sm"
                    : "bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-sm"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
          {isTyping && (
            <div className="text-gray-500 text-sm font-bold animate-pulse px-4">
              Coach is typing...
            </div>
          )}
        </div>
        <div className="p-4 bg-gray-950 border-t border-gray-800">
          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && askCoach()}
              placeholder="Ask for guidance or confession..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-blue-500"
            />
            <button
              onClick={askCoach}
              disabled={isTyping}
              className="bg-blue-600 hover:bg-blue-500 text-white px-5 rounded-xl font-bold transition disabled:opacity-50"
            >
              <Zap size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderVault = () => (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => setCurrentRoute("hub")}
          className="p-2 bg-gray-800 rounded-lg text-white"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Download className="text-gray-400" /> Data Vault
        </h2>
      </div>
      <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 shadow-xl">
        <p className="text-sm text-gray-400 mb-6">
          Select your date range and choose how you want to export your data.
        </p>

        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              START DATE
            </label>
            <input
              type="date"
              value={exportStartDate}
              onChange={(e) => setExportStartDate(e.target.value)}
              className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white outline-none focus:border-gray-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-500 mb-1">
              END DATE
            </label>
            <input
              type="date"
              value={exportEndDate}
              onChange={(e) => setExportEndDate(e.target.value)}
              className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white outline-none focus:border-gray-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3">
          <button
            onClick={downloadExport}
            className="w-full py-3 rounded-xl font-bold transition-all bg-blue-600 hover:bg-blue-500 text-white flex justify-center items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
          >
            <FileDown size={18} /> Download Dark HTML Report
          </button>
          <button
            onClick={copyTextExport}
            className={`w-full py-3 rounded-xl font-bold transition-all flex justify-center items-center gap-2 ${
              copySuccess
                ? "bg-green-600 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]"
                : "bg-gray-800 hover:bg-gray-700 text-gray-300 border border-gray-600"
            }`}
          >
            <Copy size={18} />{" "}
            {copySuccess ? "Copied to Clipboard!" : "Copy as Plain Text"}
          </button>
        </div>
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6 max-w-xl mx-auto">
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => setCurrentRoute("hub")}
          className="p-2 bg-gray-800 rounded-lg text-white"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <Settings className="text-gray-400" /> Command Center
        </h2>
      </div>

      <div className="bg-gray-900 p-6 rounded-2xl border border-gray-800 shadow-xl">
        <h3 className="text-white font-bold mb-2 flex items-center gap-2">
          <Camera size={18} /> Profile Picture
        </h3>
        <div className="flex items-center gap-4 mb-6 bg-gray-950 p-4 rounded-xl border border-gray-800">
          <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-gray-600 flex-shrink-0 bg-gray-900 flex items-center justify-center shadow-lg">
            {profile.dp ? (
              <img
                src={profile.dp}
                alt="DP"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl">🦊</span>
            )}
          </div>
          <div className="flex-1">
            <label className="block w-full text-center bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-colors shadow-md">
              Choose Image
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
            <p className="text-xs text-gray-500 mt-2 text-center font-bold">
              Auto-crops to perfect circle
            </p>
          </div>
        </div>

        <h3 className="text-white font-bold mb-2">Player Name / Tag</h3>
        <input
          type="text"
          value={profile.name}
          onChange={(e) => updateProfileFirebase({ name: e.target.value })}
          className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-gray-500 mb-6"
        />

        <h3 className="text-white font-bold mb-2">
          Groq API Key (Habit Coach)
        </h3>
        <p className="text-gray-400 text-xs mb-3">
          Get your free key from{" "}
          <a
            href="https://console.groq.com"
            target="_blank"
            rel="noreferrer"
            className="text-blue-400 hover:underline"
          >
            console.groq.com
          </a>{" "}
          to awaken the coach.
        </p>
        <input
          type="password"
          value={profile.geminiKey}
          onChange={(e) => updateProfileFirebase({ geminiKey: e.target.value })}
          placeholder="Paste secret Groq key here..."
          className="w-full bg-gray-950 border border-gray-700 rounded-xl p-3 text-white focus:outline-none focus:border-blue-500"
        />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen font-sans bg-gray-950 text-gray-200 selection:bg-gray-700 p-4 md:p-8 relative">
      {toast && (
        <div className="fixed top-10 left-1/2 transform -translate-x-1/2 bg-gray-800 border border-gray-600 text-white px-6 py-3 rounded-full shadow-2xl z-[100] font-bold animate-bounce flex items-center gap-2">
          <Check size={18} className="text-green-400" /> {toast}
        </div>
      )}

      {errorMsg && (
        <div className="max-w-5xl mx-auto bg-red-600 text-white p-3 rounded-lg mb-6 flex items-start gap-2 font-bold shadow-lg">
          <AlertTriangle size={20} className="mt-0.5 flex-shrink-0" />
          <span>{errorMsg}</span>
          <button
            onClick={() => setErrorMsg("")}
            className="ml-auto hover:text-red-200"
          >
            <X size={18} />
          </button>
        </div>
      )}

      <div className="max-w-5xl mx-auto pt-2 md:pt-4">
        {currentRoute === "hub" && renderHub()}
        {currentRoute === "analysis" && renderAnalysis()}
        {currentRoute === "arena" && renderArena()}
        {currentRoute === "tracker" && renderTracker()}
        {currentRoute === "shop" && renderShop()}
        {currentRoute === "plan" && renderOngoingPlan()}
        {currentRoute === "coach" && renderCoach()}
        {currentRoute === "vault" && renderVault()}
        {currentRoute === "settings" && renderSettings()}
      </div>
    </div>
  );
}
