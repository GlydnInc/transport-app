// src/server/services/emergencyRouter.ts

import { SESClient, SendEmailCommand, SendEmailCommandInput } from "@aws-sdk/client-ses";

// ─── Socket Server Interface ──────────────────────────────────────────────────
// socket.io is not installed as a direct dependency — this structural interface
// matches exactly the surface used by this module (to().emit + emit).
// The actual socket.io Server instance satisfies this at runtime via duck-typing.

interface SocketRoom {
  emit(event: string, payload: unknown): void;
}

interface SocketServer {
  to(room: string): SocketRoom;
  emit(event: string, payload: unknown): void;
}

// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface EmergencyContact {
  name:  string;
  phone: string;
  email: string;
}

export interface InstinctModePayload {
  passengerId:  string;
  rideId:       string;
  driverId:     string;
  vehiclePlate: string;
  currentLat:   number;
  currentLng:   number;
  trackingUrl:  string;
  triggeredAt:  Date;
}

export interface DispatchResult {
  passengerId:  string;
  rideId:       string;
  contactCount: number;
  channels: {
    ses:      ChannelResult[];
    whatsapp: ChannelResult[];
    socket:   ChannelResult;
  };
}

export interface ChannelResult {
  success:    boolean;
  target?:    string;
  error?:     string;
  timestamp:  Date;
}

// ─── Repository Contract ──────────────────────────────────────────────────────

export interface EscortRepository {
  getEmergencyContactsByPassengerId(passengerId: string): Promise<EmergencyContact[]>;
}

// ─── WhatsApp Interface Types ─────────────────────────────────────────────────

interface WhatsAppMessage {
  to:   string; // E.164 format e.g. +2348012345678
  type: "text";
  text: { body: string };
}

interface WhatsAppAPIConfig {
  phoneNumberId: string;
  accessToken:   string;
  apiVersion:    string;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const REQUIRED_CONTACT_COUNT       = 3;
const WHATSAPP_REQUEST_TIMEOUT_MS  = 8000;
const SOCKET_EVENT                 = "EMERGENCY_INSTINCT_TRIGGER" as const;

const sesClient = new SESClient({
  region: process.env.AWS_REGION ?? "us-east-1",
  credentials: {
    accessKeyId:     process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

// ─── HTML Email Template ──────────────────────────────────────────────────────
// GLYDN dark-mode mailer: amber accents on dark slate, text-slate-300 for body.
// PROHIBITED: text-white (#ffffff) anywhere in this template.

function buildEmergencyEmailHtml(
  contact: EmergencyContact,
  payload: InstinctModePayload,
): string {
  const time = payload.triggeredAt.toUTCString();
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>GLYDN Emergency Alert</title>
</head>
<body style="margin:0;padding:0;background-color:#0f172a;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0f172a;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" border="0"
          style="background-color:#1e293b;border-radius:12px;overflow:hidden;border:1px solid #334155;">

          <tr>
            <td style="background-color:#1e293b;padding:28px 36px;border-bottom:2px solid #f59e0b;">
              <span style="font-size:22px;font-weight:800;color:#f59e0b;letter-spacing:2px;">GLYDN</span>
              <span style="font-size:13px;font-weight:600;color:#94a3b8;margin-left:12px;text-transform:uppercase;letter-spacing:1px;">Emergency Dispatch</span>
            </td>
          </tr>

          <tr>
            <td style="background-color:#7c2d12;padding:16px 36px;">
              <p style="margin:0;font-size:15px;font-weight:700;color:#fbbf24;text-transform:uppercase;letter-spacing:1px;">
                ⚠ INSTINCT MODE ACTIVATED — IMMEDIATE ACTION REQUIRED
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:32px 36px;">
              <p style="margin:0 0 8px 0;font-size:15px;color:#94a3b8;">Dear ${contact.name},</p>
              <p style="margin:0 0 24px 0;font-size:14px;line-height:1.7;color:#cbd5e1;">
                A passenger in your emergency contacts list has activated <strong style="color:#f59e0b;">Instinct Mode</strong>
                on the GLYDN platform. This is an automated high-priority distress signal requiring your immediate attention.
              </p>

              <table width="100%" cellpadding="0" cellspacing="0" border="0"
                style="background-color:#0f172a;border-radius:8px;border:1px solid #334155;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <p style="margin:0 0 14px 0;font-size:12px;font-weight:700;color:#f59e0b;text-transform:uppercase;letter-spacing:1.5px;">Incident Details</p>
                    <table width="100%" cellpadding="4" cellspacing="0" border="0">
                      <tr>
                        <td style="font-size:12px;color:#64748b;width:140px;">Cruise ID</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.rideId}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Vehicle Plate</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.vehiclePlate}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Operator ID</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.driverId}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Triggered At</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${time}</td>
                      </tr>
                      <tr>
                        <td style="font-size:12px;color:#64748b;">Coordinates</td>
                        <td style="font-size:13px;color:#cbd5e1;font-weight:600;">${payload.currentLat.toFixed(6)}, ${payload.currentLng.toFixed(6)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table cellpadding="0" cellspacing="0" border="0" style="margin-bottom:24px;">
                <tr>
                  <td style="background-color:#f59e0b;border-radius:6px;padding:12px 28px;">
                    <a href="${payload.trackingUrl}"
                      style="font-size:14px;font-weight:700;color:#0f172a;text-decoration:none;letter-spacing:0.5px;">
                      Track Live Location →
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin:0;font-size:12px;line-height:1.6;color:#475569;">
                If you believe this person is in immediate danger, please contact emergency services (112 / 911) immediately.
                Do not reply to this email — this is an automated dispatch from the GLYDN Security Engine.
              </p>
            </td>
          </tr>

          <tr>
            <td style="padding:20px 36px;border-top:1px solid #1e293b;background-color:#0f172a;">
              <p style="margin:0;font-size:11px;color:#334155;text-align:center;">
                GLYDN Transport &amp; FinTech Ecosystem · Automated Emergency Dispatch Router · Do Not Reply
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── Channel: AWS SES ─────────────────────────────────────────────────────────

async function dispatchSESAlert(
  contact: EmergencyContact,
  payload: InstinctModePayload,
): Promise<ChannelResult> {
  const params: SendEmailCommandInput = {
    Source:      process.env.SES_SENDER_ADDRESS!,
    Destination: { ToAddresses: [contact.email] },
    Message: {
      Subject: {
        Data:    `[GLYDN EMERGENCY] Instinct Mode Activated — Cruise ${payload.rideId}`,
        Charset: "UTF-8",
      },
      Body: {
        Html: {
          Data:    buildEmergencyEmailHtml(contact, payload),
          Charset: "UTF-8",
        },
        Text: {
          Data:    `GLYDN EMERGENCY ALERT\n\nDear ${contact.name},\n\nInstinct Mode has been activated for Cruise ID: ${payload.rideId}.\nVehicle: ${payload.vehiclePlate} | Operator: ${payload.driverId}\nTriggered: ${payload.triggeredAt.toUTCString()}\nCoordinates: ${payload.currentLat}, ${payload.currentLng}\n\nLive Tracking: ${payload.trackingUrl}\n\nIf in immediate danger, call 112 or 911.\n\n— GLYDN Security Engine`,
          Charset: "UTF-8",
        },
      },
    },
  };

  try {
    await sesClient.send(new SendEmailCommand(params));
    return { success: true, target: contact.email, timestamp: new Date() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, target: contact.email, error: message, timestamp: new Date() };
  }
}

// ─── Channel: WhatsApp Business API ──────────────────────────────────────────

async function dispatchWhatsAppAlert(
  contact: EmergencyContact,
  payload: InstinctModePayload,
): Promise<ChannelResult> {
  const config: WhatsAppAPIConfig = {
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID!,
    accessToken:   process.env.WHATSAPP_ACCESS_TOKEN!,
    apiVersion:    process.env.WHATSAPP_API_VERSION ?? "v19.0",
  };

  const endpoint = `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;

  const messageBody: WhatsAppMessage = {
    to:   contact.phone,
    type: "text",
    text: {
      body: `🚨 *GLYDN EMERGENCY ALERT*\n\nDear ${contact.name},\n\nA passenger in your emergency contacts has activated *Instinct Mode*.\n\n*Cruise ID:* ${payload.rideId}\n*Vehicle:* ${payload.vehiclePlate}\n*Time:* ${payload.triggeredAt.toUTCString()}\n\n📍 Track live location:\n${payload.trackingUrl}\n\nIf in immediate danger, call *112* or *911* now.\n\n— GLYDN Security Engine`,
    },
  };

  const controller = new AbortController();
  const timeoutId  = setTimeout(() => controller.abort(), WHATSAPP_REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method:  "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization:  `Bearer ${config.accessToken}`,
      },
      body:   JSON.stringify(messageBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorBody = await response.text();
      return {
        success:   false,
        target:    contact.phone,
        error:     `WhatsApp API error ${response.status}: ${errorBody}`,
        timestamp: new Date(),
      };
    }

    return { success: true, target: contact.phone, timestamp: new Date() };
  } catch (error) {
    clearTimeout(timeoutId);
    const message = error instanceof Error ? error.message : String(error);
    return {
      success:   false,
      target:    contact.phone,
      error:     `WhatsApp dispatch failed: ${message}`,
      timestamp: new Date(),
    };
  }
}

// ─── Channel: In-App Realtime Socket Broadcast ────────────────────────────────

export interface InstinctSocketPayload {
  event:        typeof SOCKET_EVENT;
  rideId:       string;
  passengerId:  string;
  driverId:     string;
  vehiclePlate: string;
  coordinates:  { lat: number; lng: number };
  trackingUrl:  string;
  triggeredAt:  Date;
  severity:     "CRITICAL";
}

function broadcastSocketAlert(
  io:      SocketServer,
  payload: InstinctModePayload,
): ChannelResult {
  try {
    const socketPayload: InstinctSocketPayload = {
      event:        SOCKET_EVENT,
      rideId:       payload.rideId,
      passengerId:  payload.passengerId,
      driverId:     payload.driverId,
      vehiclePlate: payload.vehiclePlate,
      coordinates:  { lat: payload.currentLat, lng: payload.currentLng },
      trackingUrl:  payload.trackingUrl,
      triggeredAt:  payload.triggeredAt,
      severity:     "CRITICAL",
    };

    io.to("admin:control-panel").emit(SOCKET_EVENT, socketPayload);
    io.emit(SOCKET_EVENT, socketPayload);

    return { success: true, target: "socket:broadcast", timestamp: new Date() };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return { success: false, target: "socket:broadcast", error: message, timestamp: new Date() };
  }
}

// ─── Primary Dispatch Orchestrator ───────────────────────────────────────────

export async function triggerInstinctModeDispatch(
  repository: EscortRepository,
  io:         SocketServer,
  payload:    InstinctModePayload,
): Promise<DispatchResult> {
  const contacts = await repository.getEmergencyContactsByPassengerId(payload.passengerId);

  if (contacts.length !== REQUIRED_CONTACT_COUNT) {
    console.warn(
      `[GLYDN:EmergencyRouter] CONTACT COUNT VIOLATION — Expected ${REQUIRED_CONTACT_COUNT}, received ${contacts.length} for passenger ${payload.passengerId}. Dispatching to all available contacts.`
    );
  }

  if (contacts.length === 0) {
    console.error(
      `[GLYDN:EmergencyRouter] CRITICAL — Zero emergency contacts returned for passenger ${payload.passengerId}. Aborting channel dispatch.`
    );
    return {
      passengerId:  payload.passengerId,
      rideId:       payload.rideId,
      contactCount: 0,
      channels: {
        ses:      [],
        whatsapp: [],
        socket:   broadcastSocketAlert(io, payload),
      },
    };
  }

  const sesResults: ChannelResult[] = await Promise.all(
    contacts.map(async (contact): Promise<ChannelResult> => {
      try {
        return await dispatchSESAlert(contact, payload);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[GLYDN:EmergencyRouter][SES] Unhandled error for ${contact.email}:`, message);
        return { success: false, target: contact.email, error: message, timestamp: new Date() };
      }
    })
  );

  const whatsappResults: ChannelResult[] = await Promise.all(
    contacts.map(async (contact): Promise<ChannelResult> => {
      try {
        return await dispatchWhatsAppAlert(contact, payload);
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        console.error(`[GLYDN:EmergencyRouter][WhatsApp] Unhandled error for ${contact.phone}:`, message);
        return { success: false, target: contact.phone, error: message, timestamp: new Date() };
      }
    })
  );

  let socketResult: ChannelResult;
  try {
    socketResult = broadcastSocketAlert(io, payload);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[GLYDN:EmergencyRouter][Socket] Unhandled broadcast error:`, message);
    socketResult = { success: false, target: "socket:broadcast", error: message, timestamp: new Date() };
  }

  console.log(`[GLYDN:EmergencyRouter] Instinct Mode dispatch complete`, {
    passengerId:          payload.passengerId,
    rideId:               payload.rideId,
    contactCount:         contacts.length,
    sesSuccessCount:      sesResults.filter((r) => r.success).length,
    whatsappSuccessCount: whatsappResults.filter((r) => r.success).length,
    socketSuccess:        socketResult.success,
  });

  return {
    passengerId:  payload.passengerId,
    rideId:       payload.rideId,
    contactCount: contacts.length,
    channels: {
      ses:      sesResults,
      whatsapp: whatsappResults,
      socket:   socketResult,
    },
  };
}