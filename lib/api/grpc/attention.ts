import 'server-only';
import type { CallOptions, ClientUnaryCall, Metadata, ServiceError } from '@grpc/grpc-js';
import { grpcCall, type GrpcCallOptions, type GrpcResult } from './client';
import { AttentionServiceClient } from './gen/ltedu/attention/v1/attention';

type Unary<Req, Res> = (request: Req, metadata: Metadata, options: Partial<CallOptions>, callback: (error: ServiceError | null, response: Res) => void) => ClientUnaryCall;
type Call<Req, Res> = (request: Req, options: GrpcCallOptions & { token: string }) => Promise<GrpcResult<Res>>;

const attention =
  <Req, Res>(pick: (client: AttentionServiceClient) => Unary<Req, Res>): Call<Req, Res> =>
  (request, options) =>
    grpcCall(AttentionServiceClient, (client, md, opts, cb) => pick(client).call(client, request, md, opts, cb), options);

// ltedu.attention.v1.AttentionService (lt-edu-api/proto/ltedu/attention/v1/attention.proto): the site's inquiries and
// the Libro de Reclamaciones, for dirección and secretaría
export const attentionRpc = {
  summary: attention((c) => c.getAttentionSummary),
  contactRequests: attention((c) => c.listContactRequests),
  contactRequest: attention((c) => c.getContactRequest),
  setContactStatus: attention((c) => c.setContactRequestStatus),
  complaints: attention((c) => c.listComplaints),
  complaint: attention((c) => c.getComplaint),
  answer: attention((c) => c.answerComplaint),
  resend: attention((c) => c.resendComplaintMail),
  export: attention((c) => c.exportComplaints),
};
