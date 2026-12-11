import re


REFUSAL = "I’m WellBot, a medical guidance assistant. I can only help with medical and healthcare-related questions."

MEDICAL_TERMS = {
    "health", "symptom", "pain", "medicine", "medication", "doctor", "nurse", "hospital", "clinic",
    "disease", "condition", "diagnosis", "treatment", "body", "blood", "fever", "cough", "rash",
    "headache", "stomach", "mental", "anxiety", "depression", "nutrition", "vitamin", "first aid",
    "pregnant", "pregnancy", "injury", "wound", "sleep", "allergy", "diabetes", "heart", "breath",
    "vaccine", "exercise", "therapy", "healthcare", "wellness", "dose", "side effect", "lab",
    "dehydration", "hydration", "dizzy", "dizziness", "nausea", "vomit", "diarrhea", "constipation",
    "blood pressure", "cholesterol", "burn", "bruise", "sore throat", "earache", "toothache",
}

URGENT_PATTERNS = (
    r"chest pain", r"can't breathe", r"cannot breathe", r"difficulty breathing", r"severe bleeding",
    r"unconscious", r"stroke", r"face droop", r"suicid", r"overdose", r"seizure", r"blue lips",
    r"vomiting blood", r"emergency",
)


def classify_message(message: str, conversation_context: str = "") -> tuple[bool, bool]:
    text = f"{conversation_context} {message}".lower().strip()

    words = set(re.findall(r"[a-z]+", text))

    extra_medical_terms = {
        "symptoms", "symptomatic", "iron", "deficiency", "anemia",
        "anaemia", "foods", "food", "diet", "deficient", "mineral",
        "vitamins", "nutrition", "infection", "inflammation",
        "tiredness", "fatigue", "weakness", "health", "medical",
        "blood", "test", "report", "reports", "organ", "treatment"
    }

    allowed = (
        bool(words.intersection(MEDICAL_TERMS))
        or bool(words.intersection(extra_medical_terms))
        or any(term in text for term in MEDICAL_TERMS if " " in term)
    )

    urgent = any(re.search(pattern, text) for pattern in URGENT_PATTERNS)

    return allowed, urgent


def fallback_response(message: str, language: str, urgent: bool) -> str:
    text = message.lower()
    if urgent:
        return (
            "This may describe a time-sensitive medical emergency. If these symptoms are happening now or getting worse, "
            "contact your local emergency services or go to the nearest emergency department immediately. Do not drive "
            "yourself if you feel unsafe. I can share general information, but I cannot assess or diagnose you remotely."
        )
    if any(word in text for word in ("fever", "cough", "cold", "flu")):
        answer = "For fever or respiratory symptoms, rest, drink fluids, monitor your temperature, and note how long symptoms have lasted. Seek clinical advice if symptoms are severe, persistent, or worsening."
    elif any(word in text for word in ("headache", "migraine", "pain")):
        answer = "Pain can have many causes. Consider when it started, its severity, triggers, and any associated symptoms. A clinician can help determine the cause, especially for new, sudden, severe, or recurring pain."
    elif any(word in text for word in ("anxiety", "stress", "depress", "mental")):
        answer = "Mental health symptoms are common and treatable. Gentle routines, sleep, social support, and speaking with a qualified professional can help. If you may hurt yourself, seek emergency help now or contact a crisis service in your area."
    elif any(word in text for word in ("medicine", "medication", "dose", "side effect")):
        answer = "Medication information depends on the exact medicine, your age, conditions, allergies, and other medicines. Check the official label and ask a pharmacist or clinician rather than changing a dose on your own."
    elif any(word in text for word in ("diet", "nutrition", "vitamin", "exercise")):
        answer = "A balanced pattern usually includes varied whole foods, adequate fluids, regular movement appropriate for your ability, and consistent sleep. A registered dietitian or clinician can tailor advice to your health needs."
    else:
        answer = "I can help explain symptoms, conditions, prevention, nutrition, mental health, first aid, and general medication information. Tell me what you are experiencing, when it began, and what concerns you most."
    translated_note = " The response is in English; translated medical content should be reviewed with a qualified professional." if language != "English" else ""
    return f"{answer}{translated_note}"
