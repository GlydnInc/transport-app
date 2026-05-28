/**
 * src/lib/safety/autodialer.ts
 * GLYDN MODULE 4 — Native OS Telephony Invocation Lifecycle Manager
 */

export class AutoDialer {
  private retryTimers: Map<string, NodeJS.Timeout> = new Map();
  private maxRetries = 3;

  constructor() {}

  public initiateAutodial(eventId: string, phoneNumber: string): void {
    if (this.retryTimers.has(eventId)) return;

    this.executeDialerProtocol(phoneNumber);
    this.scheduleRetryLoop(eventId, phoneNumber, 1);
  }

  private executeDialerProtocol(phoneNumber: string): void {
    if (typeof window !== 'undefined') {
      window.location.href = `tel:${phoneNumber}`;
    }
  }

  private scheduleRetryLoop(eventId: string, phoneNumber: string, attempt: number): void {
    if (attempt > this.maxRetries) {
      // == HIGHLIGHTED UPDATE: Explicit Memory Leak Cleanups ==
      this.retryTimers.delete(eventId); 
      return;
    }

    const timer = setTimeout(() => {
      this.executeDialerProtocol(phoneNumber);
      this.scheduleRetryLoop(eventId, phoneNumber, attempt + 1);
    }, 15000);

    this.retryTimers.set(eventId, timer);
  }

  public cancelAutodial(eventId: string): void {
    const activeTimer = this.retryTimers.get(eventId);
    if (activeTimer) {
      clearTimeout(activeTimer);
      // == HIGHLIGHTED UPDATE: Explicit Resource Deallocation on Cancel ==
      this.retryTimers.delete(eventId); 
    }
  }
}