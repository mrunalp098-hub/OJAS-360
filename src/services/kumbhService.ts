import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { ref, uploadBytes } from 'firebase/storage';
import {
  db,
  handleFirestoreError,
  OperationType,
  PRIMARY_ADMIN_EMAIL,
  storage,
} from '../lib/firebase';
import {
  SEED_ANNOUNCEMENTS,
  SEED_EVENTS,
  SEED_EXPERIENCE_CENTRE,
  SEED_IMPORTANT_DATES,
} from '../data/kumbhSeedData';
import type {
  AnnouncementItem,
  AssistanceCategory,
  AssistanceRequestRecord,
  ExperienceCentreData,
  ImportantDateItem,
  InternationalVisitorFormInput,
  InternationalVisitorRecord,
  KumbhEvent,
  LanguageCode,
  VisitorRegistrationStatus,
  VolunteerFormInput,
  VolunteerPrivatePii,
  VolunteerPublicProfile,
  VolunteerStatus,
} from '../types/kumbh';
import { generateRegistrationId } from '../utils/platformLogic';

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`;
}

export async function syncUserProfile(
  uid: string,
  email: string,
  displayName: string,
  preferredLanguage: LanguageCode,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    const safeName = (displayName || email.split('@')[0] || 'Pilgrim').slice(0, 120);
    if (!snap.exists()) {
      const role = email === PRIMARY_ADMIN_EMAIL ? 'admin' : 'visitor';
      await setDoc(userRef, {
        uid,
        email: email.slice(0, 200),
        displayName: safeName,
        role,
        preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(userRef, {
        displayName: safeName,
        preferredLanguage,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkIsAdminInDb(uid: string, email: string | null): Promise<boolean> {
  if (email === PRIMARY_ADMIN_EMAIL) return true;
  try {
    const adminSnap = await getDoc(doc(db, 'admins', uid));
    return adminSnap.exists();
  } catch {
    return false;
  }
}

// --- Events ---
export async function fetchEvents(): Promise<KumbhEvent[]> {
  const path = 'events';
  try {
    const q = query(collection(db, path), orderBy('date', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<KumbhEvent, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveEvent(
  eventData: Omit<KumbhEvent, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || makeDocId('evt');
  const path = `events/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'events', id), {
        title: eventData.title.trim().slice(0, 160),
        category: eventData.category,
        date: eventData.date.trim().slice(0, 20),
        startTime: eventData.startTime.trim().slice(0, 20),
        endTime: (eventData.endTime ?? '').trim().slice(0, 20),
        location: eventData.location.trim().slice(0, 120),
        description: eventData.description.trim().slice(0, 1200),
        verificationStatus: eventData.verificationStatus,
        published: eventData.published,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'events', id), {
        title: eventData.title.trim().slice(0, 160),
        category: eventData.category,
        date: eventData.date.trim().slice(0, 20),
        startTime: eventData.startTime.trim().slice(0, 20),
        endTime: (eventData.endTime ?? '').trim().slice(0, 20),
        location: eventData.location.trim().slice(0, 120),
        description: eventData.description.trim().slice(0, 1200),
        verificationStatus: eventData.verificationStatus,
        published: eventData.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeEvent(id: string): Promise<void> {
  const path = `events/${id}`;
  try {
    await deleteDoc(doc(db, 'events', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Important Dates ---
export async function fetchImportantDates(): Promise<ImportantDateItem[]> {
  const path = 'important_dates';
  try {
    const q = query(collection(db, path), orderBy('isoDate', 'asc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<ImportantDateItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveImportantDate(
  item: Omit<ImportantDateItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || makeDocId('date');
  const path = `important_dates/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'important_dates', id), {
        title: item.title.trim().slice(0, 160),
        dateLabel: item.dateLabel.trim().slice(0, 60),
        isoDate: item.isoDate.trim().slice(0, 20),
        type: item.type,
        summary: item.summary.trim().slice(0, 600),
        verificationStatus: item.verificationStatus,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'important_dates', id), {
        title: item.title.trim().slice(0, 160),
        dateLabel: item.dateLabel.trim().slice(0, 60),
        isoDate: item.isoDate.trim().slice(0, 20),
        type: item.type,
        summary: item.summary.trim().slice(0, 600),
        verificationStatus: item.verificationStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeImportantDate(id: string): Promise<void> {
  const path = `important_dates/${id}`;
  try {
    await deleteDoc(doc(db, 'important_dates', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Announcements ---
export async function fetchAnnouncements(): Promise<AnnouncementItem[]> {
  const path = 'announcements';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AnnouncementItem, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveAnnouncement(
  item: Omit<AnnouncementItem, 'id' | 'createdAt' | 'updatedAt'>,
  existingId?: string,
): Promise<string> {
  const id = existingId || makeDocId('ann');
  const path = `announcements/${id}`;
  try {
    if (existingId) {
      await updateDoc(doc(db, 'announcements', id), {
        title: item.title.trim().slice(0, 160),
        body: item.body.trim().slice(0, 1000),
        severity: item.severity,
        published: item.published,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'announcements', id), {
        title: item.title.trim().slice(0, 160),
        body: item.body.trim().slice(0, 1000),
        severity: item.severity,
        published: item.published,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return id;
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function removeAnnouncement(id: string): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Experience Centre ---
export async function fetchExperienceCentre(): Promise<ExperienceCentreData | null> {
  const path = 'experience_centre/main';
  try {
    const snap = await getDoc(doc(db, 'experience_centre', 'main'));
    if (!snap.exists()) return null;
    return {
      id: snap.id,
      ...(snap.data() as Omit<ExperienceCentreData, 'id'>),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveExperienceCentre(
  data: Omit<ExperienceCentreData, 'id' | 'updatedAt'>,
): Promise<void> {
  const path = 'experience_centre/main';
  try {
    await setDoc(doc(db, 'experience_centre', 'main'), {
      overview: data.overview.trim().slice(0, 1500),
      locationAddress: data.locationAddress.trim().slice(0, 300),
      openingHours: data.openingHours.trim().slice(0, 200),
      contactInfo: data.contactInfo.trim().slice(0, 200),
      facilitiesSummary: (data.facilitiesSummary ?? '').trim().slice(0, 800),
      exhibitionsSummary: (data.exhibitionsSummary ?? '').trim().slice(0, 800),
      guidelinesSummary: (data.guidelinesSummary ?? '').trim().slice(0, 800),
      statusNote: data.statusNote.trim().slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Volunteers (Split Public + Private PII) ---
export async function fetchPublicVolunteers(): Promise<VolunteerPublicProfile[]> {
  const path = 'volunteers';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<VolunteerPublicProfile, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchVolunteerPrivatePii(
  volunteerId: string,
): Promise<VolunteerPrivatePii | null> {
  const path = `volunteers/${volunteerId}/private/pii`;
  try {
    const snap = await getDoc(doc(db, 'volunteers', volunteerId, 'private', 'pii'));
    if (!snap.exists()) return null;
    return snap.data() as VolunteerPrivatePii;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createVolunteerRegistration(
  ownerUid: string,
  input: VolunteerFormInput,
): Promise<{ id: string; registrationId: string }> {
  const id = makeDocId('vol');
  const registrationId = generateRegistrationId('VOL');
  const path = `volunteers/${id}`;

  try {
    const batch = writeBatch(db);
    const publicRef = doc(db, 'volunteers', id);
    const piiRef = doc(db, 'volunteers', id, 'private', 'pii');

    batch.set(publicRef, {
      registrationId,
      ownerUid,
      fullName: input.fullName.trim().slice(0, 120),
      city: input.city.trim().slice(0, 80),
      state: input.state.trim().slice(0, 80),
      languagesKnown: input.languagesKnown.slice(0, 10),
      skills: input.skills.slice(0, 12),
      areaOfInterest: input.areaOfInterest.trim().slice(0, 100),
      preferredDates: input.preferredDates.trim().slice(0, 120),
      availableSlots: input.availableSlots.trim().slice(0, 120),
      assignedDepartment: 'Unassigned',
      status: 'Pending',
      experienceSummary: (input.experienceSummary ?? '').trim().slice(0, 600),
      profilePhotoUrl: (input.profilePhotoUrl ?? '').trim().slice(0, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(piiRef, {
      ownerUid,
      age: Number(input.age),
      gender: (input.gender ?? '').trim().slice(0, 40),
      mobileNumber: input.mobileNumber.trim().slice(0, 24),
      email: input.email.trim().slice(0, 200),
      address: input.address.trim().slice(0, 300),
      emergencyContact: input.emergencyContact.trim().slice(0, 160),
      consentAccepted: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await batch.commit();
    return { id, registrationId };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateVolunteerAdminStatus(
  volunteerId: string,
  status: VolunteerStatus,
  assignedDepartment: string,
): Promise<void> {
  const path = `volunteers/${volunteerId}`;
  try {
    await updateDoc(doc(db, 'volunteers', volunteerId), {
      status,
      assignedDepartment: (assignedDepartment.trim() || 'Unassigned').slice(0, 100),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- International Visitors ---
export async function fetchMyInternationalRegistrations(
  ownerUid: string,
): Promise<InternationalVisitorRecord[]> {
  const path = 'international_visitors';
  try {
    const q = query(
      collection(db, path),
      where('ownerUid', '==', ownerUid),
      limit(20),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InternationalVisitorRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchAllInternationalVisitorsAdmin(): Promise<
  InternationalVisitorRecord[]
> {
  const path = 'international_visitors';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(150));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<InternationalVisitorRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createInternationalVisitorRegistration(
  ownerUid: string,
  input: InternationalVisitorFormInput,
  selectedFile?: File | null,
): Promise<{ id: string; registrationId: string; uploadNotice?: string }> {
  const id = makeDocId('intl');
  const registrationId = generateRegistrationId('INT');
  const path = `international_visitors/${id}`;
  let documentReferenceName = input.documentReferenceName ?? '';
  let uploadNotice: string | undefined;

  if (selectedFile) {
    try {
      const storageRef = ref(
        storage,
        `international_visitors/${ownerUid}/${id}_${selectedFile.name.slice(0, 80)}`,
      );
      await uploadBytes(storageRef, selectedFile);
      documentReferenceName = `Uploaded: ${selectedFile.name.slice(0, 160)}`;
    } catch {
      // If Storage bucket rules aren't provisioned in preview, still store secure file reference safely
      documentReferenceName = `Declared reference: ${selectedFile.name.slice(0, 160)}`;
      uploadNotice =
        'File attachment reference recorded securely; physical file storage requires cloud bucket activation.';
    }
  }

  try {
    await setDoc(doc(db, 'international_visitors', id), {
      registrationId,
      ownerUid,
      fullNamePassport: input.fullNamePassport.trim().slice(0, 150),
      nationality: input.nationality.trim().slice(0, 80),
      countryOfResidence: input.countryOfResidence.trim().slice(0, 80),
      email: input.email.trim().slice(0, 200),
      mobileWithCountryCode: input.mobileWithCountryCode.trim().slice(0, 30),
      passportNumber: input.passportNumber.trim().slice(0, 30),
      visaType: input.visaType.trim().slice(0, 60),
      visaStatus: input.visaStatus,
      visaValidFrom: (input.visaValidFrom ?? '').trim().slice(0, 20),
      visaValidTo: (input.visaValidTo ?? '').trim().slice(0, 20),
      indiaArrivalDate: input.indiaArrivalDate.trim().slice(0, 20),
      indiaDepartureDate: input.indiaDepartureDate.trim().slice(0, 20),
      nashikArrivalDate: input.nashikArrivalDate.trim().slice(0, 20),
      nashikDepartureDate: input.nashikDepartureDate.trim().slice(0, 20),
      visitorCount: Number(input.visitorCount),
      accommodationName: (input.accommodationName ?? '').trim().slice(0, 150),
      accommodationAddress: (input.accommodationAddress ?? '').trim().slice(0, 300),
      emergencyContact: input.emergencyContact.trim().slice(0, 160),
      languagePreference: input.languagePreference.trim().slice(0, 40),
      specialAssistance: (input.specialAssistance ?? '').trim().slice(0, 400),
      documentReferenceName: documentReferenceName.slice(0, 200),
      privacyConsent: true,
      status: 'Registered',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, registrationId, uploadNotice };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateInternationalVisitorStatus(
  visitorId: string,
  status: VisitorRegistrationStatus,
): Promise<void> {
  const path = `international_visitors/${visitorId}`;
  try {
    await updateDoc(doc(db, 'international_visitors', visitorId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteInternationalVisitorRegistration(
  visitorId: string,
): Promise<void> {
  const path = `international_visitors/${visitorId}`;
  try {
    await deleteDoc(doc(db, 'international_visitors', visitorId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// --- Assistance Requests ---
export async function createAssistanceRequest(
  ownerUid: string,
  requesterName: string,
  category: AssistanceCategory,
  details: string,
): Promise<{ id: string; requestId: string }> {
  const id = makeDocId('req');
  const requestId = generateRegistrationId('REQ');
  const path = `assistance_requests/${id}`;
  try {
    await setDoc(doc(db, 'assistance_requests', id), {
      requestId,
      ownerUid,
      requesterName: requesterName.trim().slice(0, 120),
      category,
      details: details.trim().slice(0, 1000),
      status: 'Open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { id, requestId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchAllAssistanceRequestsAdmin(): Promise<
  AssistanceRequestRecord[]
> {
  const path = 'assistance_requests';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<AssistanceRequestRecord, 'id'>),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateAssistanceRequestStatus(
  id: string,
  status: 'Open' | 'In Progress' | 'Resolved',
): Promise<void> {
  const path = `assistance_requests/${id}`;
  try {
    await updateDoc(doc(db, 'assistance_requests', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Explicit Admin Seed Action (Quota-safe, runs once on admin click) ---
export async function seedInitialCatalogToFirestore(): Promise<void> {
  const batch = writeBatch(db);
  for (const ev of SEED_EVENTS) {
    batch.set(doc(db, 'events', ev.id), {
      title: ev.title,
      category: ev.category,
      date: ev.date,
      startTime: ev.startTime,
      endTime: ev.endTime ?? '',
      location: ev.location,
      description: ev.description,
      verificationStatus: ev.verificationStatus,
      published: ev.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  for (const d of SEED_IMPORTANT_DATES) {
    batch.set(doc(db, 'important_dates', d.id), {
      title: d.title,
      dateLabel: d.dateLabel,
      isoDate: d.isoDate,
      type: d.type,
      summary: d.summary,
      verificationStatus: d.verificationStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  for (const a of SEED_ANNOUNCEMENTS) {
    batch.set(doc(db, 'announcements', a.id), {
      title: a.title,
      body: a.body,
      severity: a.severity,
      published: a.published,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  batch.set(doc(db, 'experience_centre', 'main'), {
    overview: SEED_EXPERIENCE_CENTRE.overview,
    locationAddress: SEED_EXPERIENCE_CENTRE.locationAddress,
    openingHours: SEED_EXPERIENCE_CENTRE.openingHours,
    contactInfo: SEED_EXPERIENCE_CENTRE.contactInfo,
    facilitiesSummary: SEED_EXPERIENCE_CENTRE.facilitiesSummary ?? '',
    exhibitionsSummary: SEED_EXPERIENCE_CENTRE.exhibitionsSummary ?? '',
    guidelinesSummary: SEED_EXPERIENCE_CENTRE.guidelinesSummary ?? '',
    statusNote: SEED_EXPERIENCE_CENTRE.statusNote,
    updatedAt: serverTimestamp(),
  });
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
