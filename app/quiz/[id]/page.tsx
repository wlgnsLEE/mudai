import type { Metadata } from "next";
import { redirect } from "next/navigation";
import QuizPageClient from "@/features/quiz-play/components/QuizPageClient";
import {
  buildQuizMetadata,
  fetchPublicQuizForMetadata,
} from "@/lib/quizMetadata";

type QuizPageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: QuizPageProps): Promise<Metadata> {
  const { id } = await params;
  const quiz = await fetchPublicQuizForMetadata(id);

  return buildQuizMetadata(id, quiz);
}

export default async function QuizPage({ params }: QuizPageProps) {
  const { id } = await params;
  const quiz = await fetchPublicQuizForMetadata(id);

  if (quiz && id !== quiz.public_id) {
    redirect(`/quiz/${quiz.public_id}`);
  }

  return <QuizPageClient quizId={id} />;
}
