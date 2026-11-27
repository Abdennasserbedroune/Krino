"use client";

import { useCallback } from "react";
import { useLanguage } from "./LanguageContext";

// Landing page copy, keyed by the English text. Missing keys fall back to English.
const FR: Record<string, string> = {
  // header + hero
  "Sign in": "Se connecter",
  "Get started": "S'inscrire",
  "Trusted by 2,800+ job seekers & recruiters": "Adopté par plus de 2 800 candidats et recruteurs",
  "Select user mode": "Choisir le profil",
  "Job Hunter": "Candidat",
  "HR Teams": "Équipes RH",
  "Is your resume": "Votre CV est-il",
  "Find the right hire": "Trouvez le bon profil",
  "ATS systems reject 75% of resumes before a human sees them. Krino shows you exactly why — and how to fix it in seconds.":
    "Les ATS rejettent 75 % des CV avant qu'un humain ne les lise. Krino vous montre exactement pourquoi, et comment corriger cela en quelques secondes.",
  "Manual screening wastes 80% of recruiter time on unqualified resumes. Krino ranks candidates instantly against your exact criteria.":
    "Le tri manuel fait perdre 80 % du temps des recruteurs sur des CV non qualifiés. Krino classe instantanément les candidats selon vos critères.",
  "Analyse my resume": "Analyser mon CV",
  "Start screening": "Commencer le tri",
  "See how it works": "Voir comment ça marche",
  "ATS rejection rate": "de rejet par les ATS",
  "Resumes analysed": "CV analysés",
  "Pass-rate improvement": "de réussite en plus",

  // feature cards
  "Job Hunter Features": "Fonctionnalités candidats",
  "HR Teams Features": "Fonctionnalités équipes RH",
  "ATS Score": "Score ATS",
  "Instant breakdown of how automated systems read your resume across keywords, format, length, and section structure.":
    "Analyse immédiate de la lecture de votre CV par les systèmes automatisés : mots-clés, format, longueur et structure.",
  "Keyword Gap Detector": "Mots-clés manquants",
  "Side-by-side view of exactly which skills the job description demands that your resume is missing.":
    "Comparez les compétences exigées par l'offre avec celles qui manquent à votre CV.",
  "Job Match Score": "Score de compatibilité",
  "Real-time match percentage against any posting — plus a prioritized action list to close the gap.":
    "Taux de compatibilité en temps réel avec n'importe quelle offre, plus une liste d'actions prioritaires.",
  "AI Rewrite Engine": "Réécriture par IA",
  "Weak bullets are rewritten into quantified impact statements that ATS systems rank highly.":
    "Les formulations faibles deviennent des résultats chiffrés bien classés par les ATS.",
  "Mass Screening": "Tri en masse",
  "Rank hundreds of applicants in seconds. Every candidate gets a transparent score against your exact role criteria.":
    "Classez des centaines de candidatures en quelques secondes, avec un score transparent selon vos critères.",
  "Custom Criteria Engine": "Critères personnalisés",
  "Define your own must-have and nice-to-have attributes. Krino scores every resume against your rubric, not a generic model.":
    "Définissez l'indispensable et le souhaitable. Krino note chaque CV selon votre grille, pas un modèle générique.",
  "Blind Review Mode": "Évaluation anonyme",
  "Strip names, photos, and location from all resumes before scoring. Hire on merit, audit-ready by design.":
    "Masquez noms, photos et lieux avant la notation. Recrutez au mérite, avec un processus vérifiable.",
  "Pipeline Intelligence": "Analyse du vivier",
  "Track which sourcing channels actually produce quality hires so you can cut spend on noise and double down on signal.":
    "Identifiez les canaux qui apportent de bonnes recrues et concentrez-y votre budget.",

  // card visuals
  "Keywords": "Mots-clés",
  "Format": "Format",
  "Length": "Longueur",
  "Sections": "Sections",
  "Communication": "Communication",
  "Leadership": "Leadership",
  "4 high-impact keywords missing from your resume": "4 mots-clés importants manquent à votre CV",
  "Match": "Match",
  "↑ +11 pts potential": "↑ +11 pts possibles",
  "Add 3 missing keywords": "Ajoutez 3 mots-clés",
  "to reach 95% match": "pour atteindre 95 %",
  "Responsible for managing projects and working with teams to deliver results on time":
    "Chargé de gérer des projets et de travailler avec des équipes pour livrer à temps",
  "Led cross-functional team of 8 to deliver 4 product sprints, reducing time-to-market by 30%":
    "Pilotage d'une équipe pluridisciplinaire de 8 personnes sur 4 sprints, délai de mise sur le marché réduit de 30 %",
  "AI rewrites weak bullets into quantified impact": "L'IA transforme les points faibles en résultats chiffrés",
  "Top Match": "Meilleur profil",
  "Role criteria — Senior ML Engineer": "Critères du poste : ingénieur ML senior",
  "5+ yrs exp": "5 ans d'exp. et +",
  "Data Science": "Data science",
  "Remote OK": "Télétravail",
  "Spanish": "Espagnol",
  "PhD": "Doctorat",
  "Team Lead": "Chef d'équipe",
  "Merit": "Mérite",
  "Name": "Nom",
  "Location": "Lieu",
  "Age": "Âge",
  "Photo": "Photo",
  "Source": "Source",
  "Volume": "Volume",
  "Quality": "Qualité",
  "Referrals": "Cooptation",
  "Other": "Autres",
  "More coming soon": "Bientôt plus",
  "ATS integrations & more": "Intégrations ATS et plus",

  // testimonials
  '"Krino showed me in seconds why I kept getting ghosted. 3 keywords missing. Fixed them. Got 5 interviews in a week."':
    "« Krino m'a montré en quelques secondes pourquoi je restais sans réponse. 3 mots-clés manquaient. Je les ai ajoutés : 5 entretiens en une semaine. »",
  '"We cut screening time from 6 hours to 40 minutes per role. The blind review mode is now a requirement for every hire."':
    "« Nous sommes passés de 6 heures à 40 minutes de tri par poste. L'évaluation anonyme est désormais obligatoire pour chaque recrutement. »",
  '"My ATS score went from 51 to 89 in one session. The keyword gap view is the most useful job-search tool I have ever seen."':
    "« Mon score ATS est passé de 51 à 89 en une séance. La vue des mots-clés manquants est l'outil de recherche d'emploi le plus utile que j'aie vu. »",
  "Software Engineer": "Ingénieur logiciel",
  "Head of Talent, Series B startup": "Responsable des talents, startup en série B",
  "Product Manager": "Chef de produit",

  // pricing
  "Pricing": "Tarifs",
  "Simple, transparent pricing.": "Des tarifs simples et transparents.",
  "Start free. Upgrade when you need more analyses or AI rewrites.":
    "Commencez gratuitement. Passez à l'offre supérieure pour plus d'analyses ou de réécritures.",
  "Start free with one role. Scale when your pipeline grows.":
    "Commencez gratuitement avec un poste. Évoluez avec vos besoins.",
  "All plans include a 14-day free trial. No credit card required to start.":
    "Toutes les offres incluent 14 jours d'essai gratuit. Aucune carte bancaire requise.",
  "Most popular": "Le plus choisi",
  "/ forever": "/ à vie",
  "/ month": "/ mois",
  "Custom": "Sur mesure",
  "Free": "Gratuit",
  "Pro": "Pro",
  "Teams": "Équipes",
  "Starter": "Découverte",
  "Growth": "Croissance",
  "Enterprise": "Entreprise",
  "Get started with the basics. Perfect for one-time job applications.": "L'essentiel pour démarrer, idéal pour une candidature ponctuelle.",
  "For active job seekers who apply to multiple roles every week.": "Pour les candidats qui postulent à plusieurs offres chaque semaine.",
  "For career coaches and small recruiting agencies.": "Pour les coachs carrière et les petits cabinets de recrutement.",
  "Try Krino screening with a single active role.": "Testez le tri Krino sur un poste ouvert.",
  "For growing HR teams hiring across multiple roles simultaneously.": "Pour les équipes RH qui recrutent sur plusieurs postes à la fois.",
  "For large organisations with ATS integrations and compliance needs.": "Pour les grandes organisations avec des besoins d'intégration ATS et de conformité.",
  "3 resume analyses / month": "3 analyses de CV par mois",
  "ATS score breakdown": "Détail du score ATS",
  "Keyword gap view": "Vue des mots-clés manquants",
  "Basic rewrite suggestions": "Suggestions de réécriture de base",
  "Unlimited resume analyses": "Analyses de CV illimitées",
  "AI rewrite engine": "Réécriture par IA",
  "Job match scoring (unlimited)": "Scores de compatibilité illimités",
  "Priority ATS keyword suggestions": "Suggestions prioritaires de mots-clés ATS",
  "Export optimised resume PDF": "Export PDF du CV optimisé",
  "Up to 5 team members": "Jusqu'à 5 membres",
  "Shared candidate pool": "Vivier de candidats partagé",
  "Bulk resume uploads": "Import de CV en masse",
  "Custom branding on reports": "Rapports à votre image",
  "Priority support": "Assistance prioritaire",
  "1 active job posting": "1 offre active",
  "Up to 50 candidates / role": "Jusqu'à 50 candidats par poste",
  "AI candidate ranking": "Classement des candidats par IA",
  "Blind review mode": "Évaluation anonyme",
  "10 active job postings": "10 offres actives",
  "Unlimited candidates": "Candidats illimités",
  "Custom criteria engine": "Critères personnalisés",
  "Pipeline analytics dashboard": "Tableau de bord du vivier",
  "CSV export": "Export CSV",
  "Unlimited postings & candidates": "Offres et candidats illimités",
  "ATS integrations (Greenhouse, Lever)": "Intégrations ATS (Greenhouse, Lever)",
  "SSO & advanced permissions": "SSO et permissions avancées",
  "Audit logs & compliance reports": "Journaux d'audit et rapports de conformité",
  "Dedicated account manager": "Responsable de compte dédié",
  "Get started free": "Commencer gratuitement",
  "Start Pro free trial": "Essayer Pro gratuitement",
  "Talk to us": "Nous contacter",
  "Start screening free": "Trier gratuitement",
  "Start Growth trial": "Essayer Croissance",
  "Contact sales": "Contacter l'équipe",

  // closing call to action + footer
  "Get started for free": "Commencez gratuitement",
  "Your resume is getting rejected. Fix it now.": "Votre CV est rejeté. Corrigez-le maintenant.",
  "Stop screening manually. Let Krino rank candidates.": "Arrêtez le tri manuel. Laissez Krino classer les candidats.",
  "No credit card. Takes 60 seconds. Results are instant.": "Sans carte bancaire. 60 secondes. Résultats immédiats.",
  "Analyse my resume free": "Analyser mon CV gratuitement",
  "Privacy": "Confidentialité",
  "Terms": "Conditions",
  "Contact": "Contact",
};

export function useLandingText() {
  const { locale } = useLanguage();
  return useCallback((en: string) => (locale === "fr" ? FR[en] ?? en : en), [locale]);
}
