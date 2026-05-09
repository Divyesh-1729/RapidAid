export const SOCKET_EVENTS = {
  // Patient emits
  REQUEST_AMBULANCE: 'request_ambulance',
  CANCEL_TRIP: 'cancel_trip',
  SEND_MESSAGE: 'send_message',

  // Driver emits
  DRIVER_ONLINE: 'driver_online',
  DRIVER_OFFLINE: 'driver_offline',
  LOCATION_UPDATE: 'location_update',
  ACCEPT_TRIP: 'accept_trip',
  REJECT_TRIP: 'reject_trip',
  ARRIVED_PATIENT: 'arrived_patient',
  MOVING_TO_HOSPITAL: 'moving_to_hospital',
  ARRIVED_HOSPITAL: 'arrived_hospital',
  COMPLETE_TRIP: 'complete_trip',

  // Hospital emits
  INCOMING_AMBULANCE: 'incoming_ambulance',
  PATIENT_UPDATE: 'patient_update',

  // CFR emits
  CFR_RESPONDING: 'cfr_responding',
  CFR_ARRIVED: 'cfr_arrived',

  // Server broadcasts TO client
  AMBULANCE_BOOKED: 'ambulance_booked',
  TRIP_ASSIGNED: 'trip_assigned',
  DRIVER_LOCATION: 'driver_location',
  TRIP_STATUS_UPDATE: 'trip_status_update',
  NEW_MESSAGE: 'new_message',
  NEARBY_EMERGENCY: 'nearby_emergency',
  SOCKET_ERROR: 'socket_error',
  TYPING: 'typing',
};

