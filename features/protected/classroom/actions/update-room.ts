'use server';

import { notFound, runRpc, validIds } from '@/features/protected/academic/lib/run-rpc';
import { classroomRpc } from '@/lib/api/grpc/classroom';
import type { AcademicResult, Room } from '../types';

// Description, publication and teacher in charge of a room; the API only lets dirección and coordinación change the
// teacher (ClassroomService.UpdateRoom)
export const updateRoomAction = async (slug: string, id: string, description: string, status: string, staffId: string): Promise<AcademicResult<Room>> =>
  validIds(id, ...(staffId ? [staffId] : []))
    ? runRpc(
        slug,
        (token) => classroomRpc.updateRoom({ institutionSlug: slug, id, description, status, staffId }, { token }),
        (d) => d.room,
        status === 'published' ? 'Aula guardada y visible para los estudiantes.' : 'Aula guardada como borrador.',
      )
    : notFound;
