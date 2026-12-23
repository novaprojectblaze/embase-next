import { prisma } from "@/lib/prisma";

export interface StudentFeeCalcOptions {
  isGovernmentQuota?: boolean;
  isFirstGraduate?: boolean;
  isHostel?: boolean;
  usesCollegeBus?: boolean;
}

export function computeTwoSemesterAcademicFee(opts: StudentFeeCalcOptions): number {
  const isGov = opts.isGovernmentQuota ?? true;
  const isFirstGrad = opts.isFirstGraduate ?? false;
  const baseFee = isGov ? 100000 : 135000;
  const discount = isFirstGrad ? 25000 : 0;
  return Math.max(0, baseFee - discount);
}

export async function ensureStudentTwoSemesterFees(
  userId: string,
  semester: number,
  isHostel: boolean,
  usesCollegeBus: boolean,
  options?: { isGovernmentQuota?: boolean; isFirstGraduate?: boolean }
) {
  const userRecord = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      isHostel: true,
      usesCollegeBus: true,
      isGovernmentQuota: true,
      isFirstGraduate: true,
    },
  });

  if (!userRecord) return;

  const effectiveGovQuota = options?.isGovernmentQuota ?? userRecord.isGovernmentQuota ?? true;
  const effectiveFirstGrad = options?.isFirstGraduate ?? userRecord.isFirstGraduate ?? false;
  const effectiveHostel = isHostel ?? userRecord.isHostel ?? false;
  const effectiveBus = usesCollegeBus ?? userRecord.usesCollegeBus ?? false;

  const academicAmount = computeTwoSemesterAcademicFee({
    isGovernmentQuota: effectiveGovQuota,
    isFirstGraduate: effectiveFirstGrad,
  });

  const semStart = semester % 2 === 0 ? semester - 1 : semester;
  const semesterPair = `Sem ${semStart}-${semStart + 1}`;

  const existingAcademic = await prisma.studentFee.findFirst({
    where: {
      userId,
      semesterPair,
      feeType: "Academic Fee",
    },
  });

  if (existingAcademic) {
    if (existingAcademic.feeStatus === "Pending" && existingAcademic.amount !== academicAmount) {
      await prisma.studentFee.update({
        where: { id: existingAcademic.id },
        data: { amount: academicAmount },
      });
    }
  } else {
    await prisma.studentFee.create({
      data: {
        userId,
        semesterPair,
        feeType: "Academic Fee",
        amount: academicAmount,
        feeStatus: "Pending",
      },
    });
  }

  if (effectiveHostel) {
    const existingHostel = await prisma.studentFee.findFirst({
      where: { userId, semesterPair, feeType: "Hostel Fee" },
    });
    if (!existingHostel) {
      await prisma.studentFee.create({
        data: {
          userId,
          semesterPair,
          feeType: "Hostel Fee",
          amount: 75000,
          feeStatus: "Pending",
        },
      });
    }
  } else if (effectiveBus) {
    const existingBus = await prisma.studentFee.findFirst({
      where: { userId, semesterPair, feeType: "College Bus Fee" },
    });
    if (!existingBus) {
      await prisma.studentFee.create({
        data: {
          userId,
          semesterPair,
          feeType: "College Bus Fee",
          amount: 7000,
          feeStatus: "Pending",
        },
      });
    }
  }
}