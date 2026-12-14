#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:8080/api}"

echo "Checking API health..."
curl -fsS "$BASE_URL/health" && echo

echo "1. Creating Patient..."
PATIENT_JSON=$(curl -fsS -X POST "$BASE_URL/patients" -H "Content-Type: application/json" -d '{
  "name": "Maya Nair",
  "age": 29,
  "gender": "Female",
  "phone": "+1-555-0142",
  "email": "maya.nair.'$$'@example.com",
  "address": "410 Cedar Ave, Oakland, CA",
  "registrationDate": "2026-12-11"
}')
PATIENT_ID=$(printf '%s' "$PATIENT_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo "Created Patient ID=$PATIENT_ID"

echo "2. Creating Doctor..."
DOCTOR_JSON=$(curl -fsS -X POST "$BASE_URL/doctors" -H "Content-Type: application/json" -d '{
  "name": "Dr. Kavita Patel",
  "specialization": "Clinical Pathology",
  "phone": "+1-555-0198",
  "email": "kavita.patel.'$$'@meridianlab.org"
}')
DOCTOR_ID=$(printf '%s' "$DOCTOR_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo "Created Doctor ID=$DOCTOR_ID"

echo "3. Creating LabTest..."
TEST_JSON=$(curl -fsS -X POST "$BASE_URL/lab-tests" -H "Content-Type: application/json" -d '{
  "name": "Comprehensive Metabolic Panel",
  "category": "BIOCHEMISTRY",
  "description": "14-analyte liver, kidney, and electrolyte panel",
  "price": 68.50,
  "normalReferenceInfo": "Glucose 70-99 mg/dL; Creatinine 0.6-1.3 mg/dL"
}')
TEST_ID=$(printf '%s' "$TEST_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
echo "Created LabTest ID=$TEST_ID"

echo "4. Creating & Reading Appointment..."
APT_JSON=$(curl -fsS -X POST "$BASE_URL/appointments" -H "Content-Type: application/json" -d "{
  \"patientId\": $PATIENT_ID,
  \"doctorId\": $DOCTOR_ID,
  \"appointmentDate\": \"2026-12-12T10:30:00\",
  \"status\": \"SCHEDULED\",
  \"reason\": \"Annual metabolic screening\"
}")
APT_ID=$(printf '%s' "$APT_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
curl -fsS "$BASE_URL/appointments/$APT_ID" > /dev/null

echo "5. Creating & Updating Sample..."
SAMPLE_JSON=$(curl -fsS -X POST "$BASE_URL/samples" -H "Content-Type: application/json" -d "{
  \"patientId\": $PATIENT_ID,
  \"testId\": $TEST_ID,
  \"sampleType\": \"Serum Separator Tube\",
  \"status\": \"COLLECTED\"
}")
SAMPLE_ID=$(printf '%s' "$SAMPLE_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")
curl -fsS -X PUT "$BASE_URL/samples/$SAMPLE_ID" -H "Content-Type: application/json" -d "{
  \"patientId\": $PATIENT_ID,
  \"testId\": $TEST_ID,
  \"sampleType\": \"Serum Separator Tube\",
  \"status\": \"IN_PROCESSING\"
}" > /dev/null

echo "6. Creating LabReport & Separate ReportResult..."
REPORT_JSON=$(curl -fsS -X POST "$BASE_URL/reports" -H "Content-Type: application/json" -d "{
  \"patientId\": $PATIENT_ID,
  \"doctorId\": $DOCTOR_ID,
  \"reportDate\": \"2026-12-11\",
  \"verificationStatus\": \"PENDING\",
  \"panelName\": \"Comprehensive Metabolic Panel\"
}")
REPORT_ID=$(printf '%s' "$REPORT_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")

RESULT_JSON=$(curl -fsS -X POST "$BASE_URL/report-results" -H "Content-Type: application/json" -d "{
  \"reportId\": $REPORT_ID,
  \"testParameter\": \"Fasting Glucose\",
  \"measuredValue\": 114.25,
  \"unit\": \"mg/dL\",
  \"referenceRange\": \"70 - 99\",
  \"refMin\": 70,
  \"refMax\": 99
}")
RESULT_ID=$(printf '%s' "$RESULT_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin)['id'])")

echo "7. Verifying FK deletion protection (expecting HTTP 409 Conflict)..."
for URL in "$BASE_URL/patients/$PATIENT_ID" "$BASE_URL/doctors/$DOCTOR_ID" "$BASE_URL/lab-tests/$TEST_ID" "$BASE_URL/reports/$REPORT_ID"; do
  STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$URL")
  if [ "$STATUS" != "409" ]; then
    echo "Expected 409 for $URL, got $STATUS" >&2
    exit 1
  fi
done

echo "8. Cleaning up children before parents (expecting 204)..."
curl -fsS -X DELETE "$BASE_URL/report-results/$RESULT_ID"
curl -fsS -X DELETE "$BASE_URL/reports/$REPORT_ID"
curl -fsS -X DELETE "$BASE_URL/samples/$SAMPLE_ID"
curl -fsS -X DELETE "$BASE_URL/appointments/$APT_ID"
curl -fsS -X DELETE "$BASE_URL/lab-tests/$TEST_ID"
curl -fsS -X DELETE "$BASE_URL/doctors/$DOCTOR_ID"
curl -fsS -X DELETE "$BASE_URL/patients/$PATIENT_ID"

echo "All Phase 2 CRUD & FK integrity checks passed."
