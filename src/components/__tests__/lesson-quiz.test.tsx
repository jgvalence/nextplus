import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LessonQuiz } from "@/components/lesson-quiz";
import type { QuizQuestion } from "@/content/lessons/types";

const questions: QuizQuestion[] = [
  {
    id: "q1",
    question: "Quelle est la capitale de la France ?",
    options: ["Lyon", "Paris", "Marseille"],
    correctOptionIndex: 1,
    explanation: "Paris est la capitale de la France.",
  },
  {
    id: "q2",
    question: "Combien font 2 + 2 ?",
    options: ["3", "4", "5"],
    correctOptionIndex: 1,
    explanation: "2 + 2 = 4.",
  },
];

const labels = {
  title: "Quiz",
  submit: "Soumettre",
  score: "Score",
  correct: "Correct",
  incorrect: "Incorrect",
  retry: "Recommencer",
  unanswered: "Réponds à toutes les questions.",
};

describe("LessonQuiz", () => {
  it("affiche le titre et toutes les questions", () => {
    render(<LessonQuiz questions={questions} labels={labels} />);
    expect(screen.getByText("Quiz")).toBeInTheDocument();
    expect(
      screen.getByText("1. Quelle est la capitale de la France ?"),
    ).toBeInTheDocument();
    expect(screen.getByText("2. Combien font 2 + 2 ?")).toBeInTheDocument();
  });

  it("désactive le bouton soumettre tant que toutes les questions ne sont pas répondues", () => {
    render(<LessonQuiz questions={questions} labels={labels} />);
    expect(
      screen.getByRole("button", { name: "Soumettre" }),
    ).toBeDisabled();
  });

  it("affiche le message d'avertissement si une question reste sans réponse", () => {
    render(<LessonQuiz questions={questions} labels={labels} />);
    expect(
      screen.getByText("Réponds à toutes les questions."),
    ).toBeInTheDocument();
  });

  it("active le bouton soumettre quand toutes les questions sont répondues", async () => {
    const user = userEvent.setup();
    render(<LessonQuiz questions={questions} labels={labels} />);

    await user.click(screen.getByText("Paris"));
    await user.click(screen.getByText("4"));

    expect(
      screen.getByRole("button", { name: "Soumettre" }),
    ).not.toBeDisabled();
  });

  it("affiche le score et les explications après soumission", async () => {
    const user = userEvent.setup();
    render(<LessonQuiz questions={questions} labels={labels} />);

    await user.click(screen.getByText("Paris")); // correct
    await user.click(screen.getByText("3")); // incorrect
    await user.click(screen.getByRole("button", { name: "Soumettre" }));

    expect(screen.getByText(/Score : 1 \/ 2/)).toBeInTheDocument();
    expect(screen.getByText(/Paris est la capitale de la France\./)).toBeInTheDocument();
    expect(screen.getByText(/2 \+ 2 = 4\./)).toBeInTheDocument();
  });

  it("affiche le bouton recommencer et réinitialise après retry", async () => {
    const user = userEvent.setup();
    render(<LessonQuiz questions={questions} labels={labels} />);

    await user.click(screen.getByText("Paris"));
    await user.click(screen.getByText("4"));
    await user.click(screen.getByRole("button", { name: "Soumettre" }));

    expect(
      screen.getByRole("button", { name: "Recommencer" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Recommencer" }));

    expect(
      screen.getByRole("button", { name: "Soumettre" }),
    ).toBeDisabled();
  });
});
