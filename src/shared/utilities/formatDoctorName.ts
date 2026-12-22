export const formatDoctorName = (
  data: {
    firstName: string,
    middleName: string | null,
    lastName: string | null
  }
) => {
  return [
    data.firstName, data.middleName, data.lastName
    ].filter(Boolean).join(" ")
}


type DoctorProfileInput = {
  firstName: string;
  middleName: string | null;
  lastName: string | null;
  qualification: string;
  additionalQualification: string | null;
  experience: string | null;
  specialization: string | null;
};

export const summarizeDoctorProfile = (doctor: DoctorProfileInput) => {
  const fullName = [
    doctor.firstName,
    doctor.middleName,
    doctor.lastName,
  ].filter(Boolean).join(" ");

  return {
    name: `Dr. ${fullName}`,
    qualification: doctor.qualification,
    additionalQualification: doctor.additionalQualification,
    experience: doctor.experience,
    specialization: doctor.specialization,
  };
};
