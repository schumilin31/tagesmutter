<?php
// Kontaktformular: nimmt die Nachricht entgegen und schickt sie per E-Mail an Oxana Nagel.
const EMPFAENGER = 'oxananagel@gmail.com';
// Absender muss zur Domain der Website gehören. Leer = noreply@<Domain>.
const ABSENDER = '';

header('Content-Type: application/json; charset=utf-8');

function antwort(int $code, bool $ok): void {
    http_response_code($code);
    echo json_encode(['ok' => $ok]);
    exit;
}

function feld(string $name): string {
    $wert = $_POST[$name] ?? '';
    return is_string($wert) ? trim($wert) : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    antwort(405, false);
}

// Verstecktes Feld: nur Spam-Bots füllen es aus. Bot bekommt "ok", es wird nichts gesendet.
if (feld('website') !== '') {
    antwort(200, true);
}

$name = feld('name');
$email = feld('email');
$nachricht = feld('nachricht');

if ($name === '' || strlen($name) > 400
    || $nachricht === '' || strlen($nachricht) > 20000
    || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    antwort(422, false);
}

$absender = ABSENDER;
if ($absender === '') {
    $domain = preg_replace('/^www\./', '', strtolower($_SERVER['SERVER_NAME'] ?? ''));
    $domain = preg_replace('/[^a-z0-9.-]/', '', $domain);
    $absender = 'noreply@' . $domain;
}

$betreff = '=?UTF-8?B?' . base64_encode('Neue Nachricht über die Website Herzi Welt') . '?=';
$text = "Name: $name\nE-Mail: $email\n\nNachricht:\n$nachricht\n";
$header = [
    'From' => "Herzi Welt <$absender>",
    'Reply-To' => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];

$gesendet = @mail(EMPFAENGER, $betreff, chunk_split(base64_encode($text)), $header);
if (!$gesendet) {
    error_log('Kontaktformular Herzi Welt: E-Mail konnte nicht gesendet werden.');
}
antwort($gesendet ? 200 : 500, $gesendet);
