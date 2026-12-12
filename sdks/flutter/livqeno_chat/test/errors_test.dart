import 'package:flutter_test/flutter_test.dart';
import 'package:livqeno_chat/livqeno_chat.dart';

void main() {
  group('parseChatErrorCode via fromServer', () {
    test('maps the server codes a client branches on', () {
      final cases = <String, LivqenoChatErrorCode>{
        'INVALID_TOKEN': LivqenoChatErrorCode.invalidToken,
        'TOKEN_EXPIRED': LivqenoChatErrorCode.tokenExpired,
        'TOKEN_REVOKED': LivqenoChatErrorCode.tokenRevoked,
        'PERMISSION_DENIED': LivqenoChatErrorCode.permissionDenied,
        'NOT_A_MEMBER': LivqenoChatErrorCode.notAMember,
        'ROOM_NOT_FOUND': LivqenoChatErrorCode.roomNotFound,
        'MESSAGE_TOO_LARGE': LivqenoChatErrorCode.messageTooLarge,
        'INVALID_CURSOR': LivqenoChatErrorCode.invalidCursor,
        'RATE_LIMITED': LivqenoChatErrorCode.rateLimited,
      };

      cases.forEach((raw, expected) {
        final error =
            LivqenoChatException.fromServer({'code': raw, 'message': 'x'});
        expect(error.code, expected, reason: raw);
      });
    });

    test('keeps an unrecognised code visible instead of discarding it', () {
      // A newer server must widen the model, not break an app, but the
      // developer still needs to see what actually arrived.
      final error = LivqenoChatException.fromServer({
        'code': 'SOME_FUTURE_CODE',
        'message': 'from a newer server',
      });

      expect(error.code, LivqenoChatErrorCode.unknown);
      expect(error.rawCode, 'SOME_FUTURE_CODE');
      expect(error.toString(), contains('SOME_FUTURE_CODE'));
    });

    test('carries retryAfterSeconds through on a rate limit', () {
      final error = LivqenoChatException.fromServer({
        'code': 'RATE_LIMITED',
        'message': 'slow down',
        'retryAfterSeconds': 7,
      });

      expect(error.retryAfterSeconds, 7);
      expect(error.isRetryable, isTrue);
    });
  });

  group('isRetryable', () {
    test('is true for transient failures', () {
      for (final code in [
        LivqenoChatErrorCode.networkError,
        LivqenoChatErrorCode.timeout,
        LivqenoChatErrorCode.connectionClosed,
        LivqenoChatErrorCode.rateLimited,
        LivqenoChatErrorCode.internalError,
      ]) {
        expect(
          LivqenoChatException(code, 'x').isRetryable,
          isTrue,
          reason: code.name,
        );
      }
    });

    test('is false for failures that would fail identically forever', () {
      // Retrying a rejected token or an oversized message just wastes
      // battery and hammers the server.
      for (final code in [
        LivqenoChatErrorCode.invalidToken,
        LivqenoChatErrorCode.tokenRevoked,
        LivqenoChatErrorCode.permissionDenied,
        LivqenoChatErrorCode.messageTooLarge,
        LivqenoChatErrorCode.notAMember,
      ]) {
        expect(
          LivqenoChatException(code, 'x').isRetryable,
          isFalse,
          reason: code.name,
        );
      }
    });
  });
}
