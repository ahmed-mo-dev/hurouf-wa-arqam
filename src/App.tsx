import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, useAuth } from "@/auth/AuthProvider";
import { LoginScreen } from "@/auth/LoginScreen";
import { ChildPicker } from "@/children/ChildPicker";
import { AddChild } from "@/children/AddChild";
import { KidHome } from "@/kid/KidHome";
import { PlayHome } from "@/kid/PlayHome";
import { ExitLock } from "@/kid/ExitLock";
import { ChildModeGate } from "@/kid/ChildModeGate";
import { StoryScreen } from '@/stories/StoryScreen';
import { SubjectItems } from "@/learning/SubjectItems";
import { LetterScreen } from "@/learning/LetterScreen";
import { ActivityScreen } from "@/learning/ActivityScreen";
import { LessonScreen } from "@/lesson/LessonScreen";
import { HarakaLesson } from "@/lesson/HarakaLesson";
import { ExamplesScreen } from "@/lesson/ExamplesScreen";
import { HarakatMap } from "@/learning/HarakatMap";
import { Dashboard } from "@/parent/Dashboard";
import { ClassHome } from "@/teacher/ClassHome";
import { Loading } from "@/components/ui";

function RequireAuth({ children }: { children: JSX.Element }) {
  const { session, loading } = useAuth();
  if (loading) return <Loading />;
  if (!session) return <Navigate to="/login" replace />;
  return children;
}

function RoleHome() {
  const { parent } = useAuth();
  if (!parent) return <Loading />;
  return parent.role === "teacher" ? (
    <Navigate to="/app/class" replace />
  ) : (
    <ChildPicker />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ChildModeGate>
        <Routes>
          <Route path="/login" element={<LoginScreen />} />
          <Route
            path="/app"
            element={
              <RequireAuth>
                <RoleHome />
              </RequireAuth>
            }
          />
          <Route
            path="/app/add-child"
            element={
              <RequireAuth>
                <AddChild />
              </RequireAuth>
            }
          />
          <Route
            path="/app/parent"
            element={
              <RequireAuth>
                <Dashboard />
              </RequireAuth>
            }
          />
          <Route
            path="/app/class"
            element={
              <RequireAuth>
                <ClassHome />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId"
            element={
              <RequireAuth>
                <KidHome />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/play"
            element={
              <RequireAuth>
                <PlayHome />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/play/:subject"
            element={
              <RequireAuth>
                <SubjectItems />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/lesson/:contentId"
            element={
              <RequireAuth>
                <LessonScreen />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/examples/:contentId"
            element={
              <RequireAuth>
                <ExamplesScreen />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/harakat"
            element={
              <RequireAuth>
                <HarakatMap />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/harakat/:harakaKey"
            element={
              <RequireAuth>
                <HarakaLesson />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/letter/:contentId"
            element={
              <RequireAuth>
                <LetterScreen />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/activity/:contentId"
            element={
              <RequireAuth>
                <ActivityScreen />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/story/:storyId"
            element={
              <RequireAuth>
                <StoryScreen />
              </RequireAuth>
            }
          />
          <Route
            path="/app/kid/:childId/exit"
            element={
              <RequireAuth>
                <ExitLock />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </ChildModeGate>
    </AuthProvider>
  );
}
